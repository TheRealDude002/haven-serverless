import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapProperty, mapAgent, mapNeighbourhood, mapFaq } from "@/lib/mappers";
import type { Property, Agent, Neighbourhood, Faq } from "@/types";
import { isGeminiAvailable, geminiChat } from "@/lib/gemini";
import {
  HAVEN_SYSTEM_PROMPT,
  buildHavenKnowledgeBlock,
} from "@/lib/haven-knowledge";
import {
  deriveFingerprint,
  consumeQuota,
  DAILY_LIMIT,
  type RateLimitResult,
} from "@/lib/rate-limit";

// ============================================================
// Helpers — RAG context
// ============================================================

function summariseProperties(props: Property[]): string {
  return JSON.stringify(
    props.map((p) => ({
      slug: p.slug,
      title: p.title,
      type: p.type,
      propertyType: p.propertyType,
      city: p.city,
      neighbourhood: p.neighbourhoodName,
      beds: p.beds,
      baths: p.baths,
      sqft: p.sqft,
      priceUSD: p.price,
      features: p.features.slice(0, 6),
      furnished: p.furnished,
      parking: p.parking,
      garden: p.garden,
      petFriendly: p.petFriendly,
      newBuild: p.newBuild,
      status: p.status,
      devStatus: p.devStatus,
    }))
  );
}

function summariseAgents(agents: Agent[]): string {
  return JSON.stringify(
    agents.map((a) => ({
      slug: a.slug,
      name: a.name,
      title: a.title,
      city: a.city,
      languages: a.languages,
      specialisations: a.specialisations,
      yearsExperience: a.yearsExperience,
      totalSales: a.totalSales,
    }))
  );
}

function summariseNeighbourhoods(neighbourhoods: Neighbourhood[]): string {
  return JSON.stringify(
    neighbourhoods.map((n) => ({
      slug: n.slug,
      name: n.name,
      city: n.city,
      avgPricePerSqft: n.avgPricePerSqft,
      priceTrendPct: n.priceTrendPct,
      trendUp: n.trendUp,
      walkScore: n.walkScore,
      description: n.description.slice(0, 220),
    }))
  );
}

function summariseFaqs(faqs: Faq[]): string {
  return JSON.stringify(
    faqs.map((f) => ({
      category: f.category,
      question: f.question,
      answer: f.answer,
    }))
  );
}

function extractJson(text: string): any | null {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(t.slice(start, end + 1));
  } catch {
    return null;
  }
}

// ============================================================
// Rule-based fallback (when no LLM is available)
// ============================================================
function fallbackMatch(
  query: string,
  props: Property[]
): { matches: { id: string; reason: string }[]; message: string } {
  const q = query.toLowerCase();
  const cityFilter = q.includes("lagos")
    ? "lagos"
    : q.includes("abuja")
    ? "abuja"
    : q.includes("port harcourt")
    ? "port-harcourt"
    : q.includes("new york") || q.includes("manhattan")
    ? "new-york"
    : q.includes("los angeles") || q.includes("la ")
    ? "los-angeles"
    : q.includes("london")
    ? "london"
    : q.includes("dubai")
    ? "dubai"
    : q.includes("paris")
    ? "paris"
    : null;
  const bedsMatch = q.match(/(\d)\s*bed/);
  const beds = bedsMatch ? Number(bedsMatch[1]) : null;
  const priceMatch = q.match(
    /(?:under|below|less than|<)\s*[\$£€]?([\d.,]+)\s*(m|k|million|thousand)?/i
  );
  let maxPrice: number | null = null;
  if (priceMatch) {
    let n = parseFloat(priceMatch[1].replace(/,/g, ""));
    const unit = (priceMatch[2] || "").toLowerCase();
    if (unit.startsWith("m") || unit.includes("million")) n *= 1_000_000;
    else if (unit.startsWith("k") || unit.includes("thousand")) n *= 1_000;
    if (q.includes("£")) n *= 1.27;
    if (q.includes("€")) n *= 1.08;
    maxPrice = n;
  }
  const wantsGarden = q.includes("garden") || q.includes("terrace") || q.includes("outdoor");
  const wantsParking = q.includes("parking") || q.includes("garage");

  let scored = props
    .map((p) => {
      let score = 0;
      if (cityFilter && p.city === cityFilter) score += 5;
      if (beds && p.beds >= beds) score += 3;
      if (maxPrice && p.price <= maxPrice) score += 4;
      if (wantsGarden && p.garden) score += 2;
      if (wantsParking && p.parking) score += 2;
      if (p.isFeatured) score += 1;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (!scored.length) {
    return {
      matches: [],
      message:
        "AI suggestions are temporarily unavailable, and I couldn't find an exact match for your request. Please try refining your search, or browse our featured properties below.",
    };
  }

  const matches = scored.map(({ p }) => ({
    id: p.slug,
    reason: `${p.beds} bed ${p.propertyType} in ${p.neighbourhoodName}, ${p.city} — matches your criteria.`,
  }));
  return {
    matches,
    message:
      "AI suggestions are temporarily unavailable, so I've matched your request against our listings using Haven's smart filter. Here are the closest matches:",
  };
}

// ============================================================
// POST /api/ai/suggest
// ============================================================
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const message: string = (body?.message ?? "").trim();
    const history: { role: string; content: string }[] = Array.isArray(
      body?.history
    )
      ? body.history
      : [];

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    // ---- Rate limit (per fingerprint, 24h rolling window) ----
    const fingerprint = deriveFingerprint(req);
    const rl: RateLimitResult = await consumeQuota(fingerprint);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: "rate_limited",
          message:
            "You've reached your daily Haven AI message limit. Please come back tomorrow or browse our listings in the meantime.",
          usage: rl,
        },
        { status: 429 }
      );
    }

    // ---- RAG context: fetch live data from DB (read-only) ----
    const [
      propertyRows,
      agentRows,
      neighbourhoodRows,
      faqRows,
    ] = await Promise.all([
      db.property.findMany({ orderBy: { listedAt: "desc" }, take: 80 }),
      db.agent.findMany({ orderBy: { name: "asc" } }),
      db.neighbourhood.findMany(),
      db.faq.findMany({ take: 24 }),
    ]);

    const allProps = propertyRows.map(mapProperty);
    const allAgents = agentRows.map(mapAgent);
    const allNeighbourhoods = neighbourhoodRows.map(mapNeighbourhood);
    const allFaqs = faqRows.map(mapFaq);

    const ragContext = [
      `## Haven property listings (${allProps.length})`,
      summariseProperties(allProps),
      "",
      `## Haven agents (${allAgents.length})`,
      summariseAgents(allAgents),
      "",
      `## Haven neighbourhoods (${allNeighbourhoods.length})`,
      summariseNeighbourhoods(allNeighbourhoods),
      "",
      `## Haven FAQs (sample)`,
      summariseFaqs(allFaqs),
      "",
      buildHavenKnowledgeBlock(),
    ].join("\n");

    // ---- Try Gemini first ----
    if (isGeminiAvailable()) {
      try {
        const geminiHistory = history
          .slice(-6)
          .map((h) => ({
            role:
              h.role === "user"
                ? ("user" as const)
                : ("model" as const),
            content: h.content,
          }));

        const text = await geminiChat({
          systemInstruction: HAVEN_SYSTEM_PROMPT,
          history: geminiHistory,
          message,
          context: ragContext,
          temperature: 0.4,
          maxOutputTokens: 1024,
        });

        const parsed = extractJson(text);
        if (parsed && Array.isArray(parsed.matches)) {
          const inScope = parsed.in_scope !== false;
          if (!inScope) {
            // Off-topic: don't return any property matches
            return NextResponse.json({
              matches: [],
              message:
                parsed.message ||
                "I'm Haven's property assistant — I can only help with Haven listings, neighbourhoods, agents, services, and the buying or renting process.",
              properties: [],
              degraded: false,
              inScope: false,
              usage: rl,
            });
          }

          const matchedSlugs: string[] = parsed.matches
            .map((m: any) => m?.id)
            .filter(Boolean)
            .slice(0, 3);
          const matchedProps = matchedSlugs
            .map((slug) => allProps.find((p) => p.slug === slug))
            .filter(Boolean) as Property[];

          return NextResponse.json({
            matches: matchedProps.map((p, i) => ({
              id: p.slug,
              reason:
                parsed.matches[i]?.reason ??
                `A ${p.beds}-bed ${p.propertyType} in ${p.neighbourhoodName}.`,
            })),
            message:
              parsed.message ??
              "Here are three Haven listings that match what you described.",
            properties: matchedProps,
            degraded: false,
            inScope: true,
            usage: rl,
          });
        }
        // If we couldn't parse JSON, fall through to fallback
      } catch (err) {
        // Gemini error — fall through to rule-based fallback
        console.error("[ai/suggest] Gemini error:", err);
      }
    }

    // ---- Final fallback: rule-based matching ----
    const fb = fallbackMatch(message, allProps);
    const matchedProps = fb.matches
      .map((m) => allProps.find((p) => p.slug === m.id))
      .filter(Boolean) as Property[];
    return NextResponse.json({
      matches: fb.matches,
      message: fb.message,
      properties: matchedProps,
      degraded: true,
      inScope: true,
      usage: rl,
    });
  } catch (e) {
    console.error("[ai/suggest] fatal:", e);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
