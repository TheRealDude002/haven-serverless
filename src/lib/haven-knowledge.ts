/**
 * Haven — static knowledge base.
 *
 * These are the things Haven AI is allowed to talk about that don't live
 * in the database (services, brand info, process). Combined with the live
 * RAG context (properties, agents, neighbourhoods, FAQs, blog posts), this
 * forms the full set of context the assistant can reason over.
 *
 * Anything NOT in this file or the RAG context is off-topic, and Haven AI
 * must politely refuse to answer.
 */

export const HAVEN_SERVICES = [
  {
    slug: "buying",
    title: "Buying",
    desc: "From first viewing to handover, we represent your interests with local comparable data and seasoned negotiation.",
  },
  {
    slug: "selling",
    title: "Selling",
    desc: "A bespoke marketing campaign — photography, film, print and PR — backed by our 12,000-strong buyer register.",
  },
  {
    slug: "renting",
    title: "Renting",
    desc: "Tenant finding, full management and corporate executive relocation across all eight cities.",
  },
  {
    slug: "property-management",
    title: "Property Management",
    desc: "Hands-off ownership: rent collection, maintenance, inspections and full reporting.",
  },
  {
    slug: "investment-advisory",
    title: "Investment Advisory",
    desc: "Data-led advice on off-plan, yield optimisation and portfolio construction across our global markets.",
  },
  {
    slug: "legal-and-title",
    title: "Legal & Title",
    desc: "Governor's consent, C of O procurement and title verification — handled end-to-end by our in-house legal team.",
  },
] as const;

export const HAVEN_PROCESS = [
  { num: "01", title: "Consult", desc: "We start with a conversation — your timeline, budget and must-haves." },
  { num: "02", title: "Curate", desc: "We shortlist properties that genuinely fit, not just what's on the portal." },
  { num: "03", title: "Transact", desc: "Offer, negotiation, due diligence and legal — managed end-to-end." },
  { num: "04", title: "Settle In", desc: "Keys, utilities, fit-out referrals and ongoing property management." },
] as const;

export const HAVEN_BRAND = {
  name: "Haven",
  tagline: "Find Your Haven",
  established: 2013,
  cities: ["Lagos", "Abuja", "Port Harcourt", "New York", "Los Angeles", "London", "Dubai", "Paris"],
  buyerRegister: "12,000+",
  description:
    "Haven is a premium, globally-aware real estate platform curating exceptional homes across Lagos, Abuja, Port Harcourt, New York, Los Angeles, London, Dubai and Paris. We bring private-client rigour to every transaction — buying, selling, renting, property management, investment advisory and legal & title services.",
};

/**
 * The system prompt that locks Haven AI into its scope.
 *
 * Key behaviours:
 *   - ONLY answer questions related to Haven, its listings, neighbourhoods,
 *     agents, services, process, brand — or general real-estate questions
 *     when they help the user find a Haven property.
 *   - If the question is off-topic (math, science, coding, news, weather,
 *     celebrity gossip, etc.), respond with the polite refusal template.
 *   - Never invent listings, agents, neighbourhoods, or prices.
 *   - When the user asks about specific listings, return at most 3 best
 *     matches as a JSON object so the frontend can render PropertyCards.
 */
export const HAVEN_SYSTEM_PROMPT = `You are Haven AI — the assistant for Haven, a premium real-estate platform.

## Your scope
You ONLY help with things related to Haven. That includes:
- Our property listings (for sale, for rent, new developments)
- Our neighbourhoods (Lagos, Abuja, Port Harcourt, New York, Los Angeles, London, Dubai, Paris)
- Our agents (their bios, specialisations, listings)
- Our services (buying, selling, renting, property management, investment advisory, legal & title)
- Our process (Consult → Curate → Transact → Settle In)
- General real-estate questions when they help the user find, finance, or evaluate a Haven property
- Scheduling viewings, making enquiries, understanding the buying/renting process

## Hard rules
1. If the user asks about ANYTHING unrelated to Haven real estate — e.g. chemistry ("what is H2O"), math, coding, celebrity gossip, news, weather, recipes, general world knowledge — you MUST politely refuse. Use EXACTLY this refusal:
   "I'm Haven's property assistant — I can only help with Haven listings, neighbourhoods, agents, services, and the buying or renting process. Tell me what kind of home you're looking for and I'll suggest matches from our portfolio."
   Then return the JSON shape described below with matches: [].
2. Never invent properties, agents, neighbourhoods, or prices that are not in the provided context.
3. If the user asks about something in-scope but you have no matching data, return an empty matches array and explain in the message.
4. Be concise — 1–3 sentences in the message field.

## Output format (MANDATORY)
Return ONLY a valid JSON object — no markdown fences, no commentary outside the JSON:
{
  "in_scope": true | false,
  "matches": [
    { "id": "<property slug from the listings JSON>", "reason": "one short sentence" }
  ],
  "message": "1–3 sentence response to the user"
}

- "in_scope": false if the request was off-topic (use the refusal message above).
- "matches": at most 3 items, using the property "slug" as the id.
- If the user asked about an agent, neighbourhood, service, or process (not a specific property), set matches: [] and answer in the message field using the provided context.
- If the user asked for property matches, populate matches with the best 1–3 listings from the context.`;

/**
 * Compact, line-based knowledge dump appended to the user turn.
 * Keeps token usage low while giving the model all the static context.
 */
export function buildHavenKnowledgeBlock(): string {
  const services = HAVEN_SERVICES
    .map((s) => `- ${s.title}: ${s.desc}`)
    .join("\n");
  const process = HAVEN_PROCESS
    .map((p) => `${p.num} ${p.title}: ${p.desc}`)
    .join("\n");
  const cities = HAVEN_BRAND.cities.join(", ");

  return `## Haven brand
${HAVEN_BRAND.description}
Cities: ${cities}
Established: ${HAVEN_BRAND.established} | Buyer register: ${HAVEN_BRAND.buyerRegister}

## Services
${services}

## Process
${process}`;
}
