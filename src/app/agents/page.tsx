"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Phone, Mail, Quote, Star, ArrowRight, Search, X } from "lucide-react";
import { cn, fakeDelay, CITY_LABELS } from "@/lib/utils";
import { useUIStore } from "@/store";
import type { Agent, Testimonial } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { apiUrl } from "@/lib/api";

const CITIES = ["", "lagos", "abuja", "port-harcourt", "new-york", "los-angeles", "london", "dubai", "paris"] as const;

/**
 * Optimise an image URL for the size we actually display at.
 *
 * - Unsplash: appends ?w=600&q=80 (forces smaller image, faster load)
 * - Pexels:   appends ?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop
 *             (compress + crop to a portrait 600×750 — perfect for agent cards)
 * - Other URLs (e.g. custom domain): returned as-is (we can't assume they
 *   support query params)
 */
function optimiseImageUrl(url: string | undefined | null): string {
  if (!url) return "";
  try {
    const u = new URL(url);
    if (u.hostname.includes("pexels.com")) {
      // Pexels supports: ?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop
      u.searchParams.set("auto", "compress");
      u.searchParams.set("cs", "tinysrgb");
      u.searchParams.set("w", "600");
      u.searchParams.set("h", "750");
      u.searchParams.set("fit", "crop");
      return u.toString();
    }
    if (u.hostname.includes("unsplash.com")) {
      u.searchParams.set("w", "600");
      u.searchParams.set("q", "80");
      return u.toString();
    }
    return url;
  } catch {
    // If URL parsing fails, just return the original
    return url;
  }
}

export default function AgentsPage() {
  return (
    <Suspense fallback={<AgentsPageSkeleton />}>
      <AgentsPageInner />
    </Suspense>
  );
}

function AgentsPageSkeleton() {
  return (
    <>
      <PageHero
        eyebrow="Our People"
        title="Advisers who know their postcodes"
        subtitle="Every Haven adviser lives in the city they serve. Licensed locally, multilingual, and accountable for a single, named client relationship."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Agents" }]}
      />
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="haven-skeleton h-64 w-full" />
                <div className="space-y-3 p-5">
                  <div className="haven-skeleton h-5 w-2/3 rounded" />
                  <div className="haven-skeleton h-4 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function AgentsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read initial filter state from URL ?city=... (so filter state survives refresh + share)
  const initialCity = searchParams.get("city") ?? "";
  const [agents, setAgents] = useState<Agent[] | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [q, setQ] = useState("");
  const [city, setCity] = useState<string>(initialCity);
  const setContactOpen = useUIStore((s) => s.setContactOpen);

  // Sync city state → URL ?city=... (replace: true so we don't pollute history)
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (city) params.set("city", city);
    else params.delete("city");
    const qs = params.toString();
    const newUrl = qs ? `/agents?${qs}` : "/agents";
    router.replace(newUrl, { scroll: false });
  }, [city, router, searchParams]);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const [ar, tr] = await Promise.all([
        fetch(apiUrl("/api/agents")).then((r) => r.json()),
        fetch(apiUrl("/api/testimonials")).then((r) => r.json()),
      ]);
      if (!alive) return;
      setAgents(ar.data ?? []);
      setTestimonials(tr.data ?? []);
    })();
    return () => { alive = false; };
  }, []);

  // Filter logic — this is fully reactive. When `city` or `q` changes,
  // this re-computes and the list re-renders.
  const filtered = (agents ?? []).filter((a) => {
    if (city && a.city !== city) return false;
    if (q) {
      const s = q.toLowerCase();
      return (
        a.name.toLowerCase().includes(s) ||
        a.specialisations.some((sp) => sp.toLowerCase().includes(s)) ||
        a.bio.toLowerCase().includes(s)
      );
    }
    return true;
  });

  const featured = [...(agents ?? [])].sort((a, b) => b.totalSales - a.totalSales).slice(0, 3);
  const hasActiveFilter = Boolean(city) || Boolean(q);

  return (
    <>
      <PageHero
        eyebrow="Our People"
        title="Advisers who know their postcodes"
        subtitle="Every Haven adviser lives in the city they serve. Licensed locally, multilingual, and accountable for a single, named client relationship."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Agents" }]}
      />

      {/* Search + city filter */}
      <div className="sticky top-16 lg:top-20 z-30 border-b border-border bg-background/95 backdrop-blur-md py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Search row */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, specialisation..."
              className="w-full h-11 rounded-full border border-border bg-card pl-10 pr-10 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
            />
            {q && (
              <button
                onClick={() => setQ("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {/* City filter — horizontal scroll on mobile, wrapping on desktop */}
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
            <div className="flex gap-2 min-w-max sm:min-w-0 sm:flex-wrap">
              {CITIES.map((c) => (
                <button
                  key={c || "all"}
                  onClick={() => setCity(c)}
                  className={cn(
                    "flex-shrink-0 rounded-full px-4 py-2 text-sm transition-colors",
                    city === c
                      ? "bg-foreground text-background"
                      : "border border-border text-foreground hover:border-gold hover:text-gold"
                  )}
                >
                  {c ? CITY_LABELS[c] : "All"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Featured — only show when no filter is active */}
      {featured.length > 0 && !hasActiveFilter && (
        <section className="bg-muted py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8">
              <span className="eyebrow text-gold">Top Performers</span>
              <h2 className="mt-2 font-display text-3xl text-foreground">Featured Advisers</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {featured.map((a, i) => (
                <motion.div key={a.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.4, delay: i * 0.08 }} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                  <div className="relative h-80 overflow-hidden">
                    <img
                      src={optimiseImageUrl(a.photo)}
                      alt={a.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs text-foreground shadow backdrop-blur">{CITY_LABELS[a.city]}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-2xl text-card-foreground">{a.name}</h3>
                    <p className="text-sm text-gold">{a.title}</p>
                    <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{a.bio}</p>
                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
                      <div><div className="font-display text-lg text-card-foreground">{a.yearsExperience}</div><div className="text-xs text-muted-foreground">years</div></div>
                      <div><div className="font-display text-lg text-card-foreground">{a.totalSales}</div><div className="text-xs text-muted-foreground">sales</div></div>
                      <div><div className="font-display text-lg text-card-foreground">{a.languages.length}</div><div className="text-xs text-muted-foreground">languages</div></div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All agents (filtered) */}
      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6 sm:mb-8 flex items-end justify-between gap-4 flex-wrap">
            <div>
              <span className="eyebrow text-gold">{hasActiveFilter ? "Search Results" : "Full Team"}</span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl text-foreground">
                {hasActiveFilter ? "Matching Advisers" : "All Advisers"}
              </h2>
            </div>
            {/* Result count + clear button */}
            <div className="flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">
                {agents === null
                  ? "Loading..."
                  : `${filtered.length} adviser${filtered.length === 1 ? "" : "s"}${city ? ` in ${CITY_LABELS[city]}` : ""}`}
              </span>
              {hasActiveFilter && (
                <button
                  onClick={() => { setCity(""); setQ(""); }}
                  className="inline-flex items-center gap-1 text-gold hover:underline"
                >
                  <X className="h-3 w-3" /> Clear
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {!agents
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card"><div className="haven-skeleton h-64 w-full" /><div className="space-y-3 p-5"><div className="haven-skeleton h-5 w-2/3 rounded" /><div className="haven-skeleton h-4 w-1/2 rounded" /></div></div>)
              : filtered.length === 0 ? (
                <div className="col-span-full py-16 text-center">
                  <p className="text-muted-foreground">No advisers match your search.</p>
                  <button
                    onClick={() => { setCity(""); setQ(""); }}
                    className="mt-3 text-sm text-gold hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              ) : filtered.map((a) => (
                  <motion.article key={a.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.3 }} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated">
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={optimiseImageUrl(a.photo)}
                        alt={a.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs text-foreground shadow backdrop-blur">{CITY_LABELS[a.city]}</span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-xl text-card-foreground">{a.name}</h3>
                      <p className="text-sm text-gold">{a.title}</p>
                      <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{a.bio}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {a.specialisations.slice(0, 2).map((s) => <span key={s} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{s}</span>)}
                      </div>
                      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
                        <div><div className="font-display text-lg text-card-foreground">{a.yearsExperience}</div><div className="text-xs text-muted-foreground">years</div></div>
                        <div><div className="font-display text-lg text-card-foreground">{a.totalSales}</div><div className="text-xs text-muted-foreground">sales</div></div>
                        <div><div className="font-display text-lg text-card-foreground">{a.languages.length}</div><div className="text-xs text-muted-foreground">langs</div></div>
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <a href={`tel:${a.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-gold"><Phone className="h-3.5 w-3.5" /> {a.phone}</a>
                      </div>
                      <a href={`mailto:${a.email}`} className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-gold"><Mail className="h-3.5 w-3.5" /> {a.email}</a>
                      <button onClick={() => setContactOpen(true)} className="mt-4 w-full rounded-full border border-gold py-2 text-sm font-medium text-gold transition-colors hover:bg-gold hover:text-white">
                        Speak to this adviser
                      </button>
                    </div>
                  </motion.article>
                ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      {testimonials.length > 0 && (
        <section className="bg-muted py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-10 text-center">
              <span className="eyebrow text-gold">Client Voices</span>
              <h2 className="mt-2 font-display text-3xl text-foreground">What our clients say</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.4, delay: i * 0.06 }} className="rounded-2xl bg-card p-8 shadow-card">
                  <Quote className="h-10 w-10 text-gold/30" />
                  <p className="mt-4 leading-relaxed text-card-foreground">{t.quote}</p>
                  <div className="mt-5 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => <Star key={j} className="h-4 w-4 fill-gold text-gold" />)}
                  </div>
                  <div className="mt-3"><div className="font-display text-lg text-card-foreground">{t.name}</div><div className="text-sm text-muted-foreground">{t.role}</div></div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Become an agent CTA */}
      <section className="bg-haven-slate-900 py-16 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="eyebrow text-gold">Careers</span>
          <h2 className="mt-3 font-display text-4xl text-white">Join Haven</h2>
          <p className="mt-4 text-haven-warm-neutral">We are always looking for exceptional advisers who share our conviction that property is a service business, not a transaction business.</p>
          <button onClick={() => setContactOpen(true)} className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-white hover:bg-gold-dark">
            Get in touch <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </>
  );
}
