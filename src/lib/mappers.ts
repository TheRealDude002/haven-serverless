import { Prisma } from "@prisma/client";
import type {
  Property,
  Agent,
  Neighbourhood,
  BlogPost,
  Faq,
} from "@/types";

// ============================================================
// Mappers: Prisma rows → clean domain types (parse JSON fields)
// ============================================================
export function mapProperty(p: any): Property {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    price: p.price,
    currency: p.currency,
    type: p.type,
    propertyType: p.propertyType,
    city: p.city,
    neighbourhood: p.neighbourhood,
    neighbourhoodName: p.neighbourhoodName,
    address: p.address,
    beds: p.beds,
    baths: p.baths,
    sqft: p.sqft,
    floor: p.floor ?? undefined,
    totalFloors: p.totalFloors ?? undefined,
    furnished: !!p.furnished,
    parking: !!p.parking,
    garden: !!p.garden,
    petFriendly: !!p.petFriendly,
    newBuild: !!p.newBuild,
    images: safeParseArr(p.images),
    floorplan: p.floorplan ?? undefined,
    features: safeParseArr(p.features),
    nearbyAmenities: safeParseArr(p.nearbyAmenities),
    agentId: p.agentId,
    isFeatured: !!p.isFeatured,
    viewCount: p.viewCount,
    listedAt: p.listedAt instanceof Date ? p.listedAt.toISOString() : p.listedAt,
    status: p.status,
    devStatus: p.devStatus ?? undefined,
    developer: p.developer ?? undefined,
    percentSold: p.percentSold ?? undefined,
    completionDate: p.completionDate ?? undefined,
    paymentPlan: p.paymentPlan ? safeParseArr(p.paymentPlan) : undefined,
  };
}

export function mapAgent(a: any): Agent {
  return {
    id: a.id,
    slug: a.slug,
    name: a.name,
    title: a.title,
    city: a.city,
    bio: a.bio,
    photo: a.photo,
    phone: a.phone,
    email: a.email,
    languages: safeParseArr(a.languages),
    specialisations: safeParseArr(a.specialisations),
    yearsExperience: a.yearsExperience,
    totalSales: a.totalSales,
    avgSalePrice: a.avgSalePrice,
  };
}

export function mapNeighbourhood(n: any): Neighbourhood {
  return {
    id: n.id,
    slug: n.slug,
    name: n.name,
    city: n.city,
    image: n.image,
    avgPricePerSqft: n.avgPricePerSqft,
    priceTrendPct: n.priceTrendPct,
    trendUp: !!n.trendUp,
    walkScore: n.walkScore,
    transportLinks: safeParseArr(n.transportLinks),
    description: n.description,
    localGuide:
      typeof n.localGuide === "string"
        ? JSON.parse(n.localGuide)
        : n.localGuide,
  };
}

export function mapBlogPost(b: any): BlogPost {
  return {
    id: b.id,
    slug: b.slug,
    title: b.title,
    excerpt: b.excerpt,
    body: b.body,
    category: b.category,
    thumbnail: b.thumbnail,
    author: b.author,
    authorRole: b.authorRole,
    publishedAt: b.publishedAt instanceof Date ? b.publishedAt.toISOString() : b.publishedAt,
    readTimeMins: b.readTimeMins,
    tags: safeParseArr(b.tags),
  };
}

export function mapFaq(f: any): Faq {
  return {
    id: f.id,
    category: f.category,
    question: f.question,
    answer: f.answer,
  };
}

function safeParseArr(v: unknown): any[] {
  if (Array.isArray(v)) return v;
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

// ============================================================
// Property filter builder (query string → Prisma where)
// ============================================================
export interface PropertyFilterParams {
  type?: string;
  city?: string;
  neighbourhood?: string;
  propertyType?: string;
  devStatus?: string;
  minPrice?: string;
  maxPrice?: string;
  beds?: string;
  baths?: string;
  minSqft?: string;
  maxSqft?: string;
  furnished?: string;
  parking?: string;
  garden?: string;
  petFriendly?: string;
  newBuild?: string;
  listedWithin?: string;
  sort?: string;
  page?: string;
  limit?: string;
  q?: string;
}

export function buildPropertyWhere(params: PropertyFilterParams): Prisma.PropertyWhereInput {
  const where: Prisma.PropertyWhereInput = {};

  if (params.type) where.type = params.type;
  if (params.city) where.city = params.city;
  if (params.neighbourhood) where.neighbourhood = params.neighbourhood;
  if (params.propertyType) where.propertyType = params.propertyType;
  if (params.devStatus) where.devStatus = params.devStatus;

  if (params.minPrice || params.maxPrice) {
    where.price = {};
    if (params.minPrice) where.price.gte = Number(params.minPrice);
    if (params.maxPrice) where.price.lte = Number(params.maxPrice);
  }
  if (params.minSqft || params.maxSqft) {
    where.sqft = {};
    if (params.minSqft) where.sqft.gte = Number(params.minSqft);
    if (params.maxSqft) where.sqft.lte = Number(params.maxSqft);
  }
  if (params.beds) where.beds = { gte: Number(params.beds) };
  if (params.baths) where.baths = { gte: Number(params.baths) };

  if (params.furnished === "true") where.furnished = 1;
  if (params.parking === "true") where.parking = 1;
  if (params.garden === "true") where.garden = 1;
  if (params.petFriendly === "true") where.petFriendly = 1;
  if (params.newBuild === "true") where.newBuild = 1;

  if (params.listedWithin) {
    const days = Number(params.listedWithin);
    if (!Number.isNaN(days)) {
      const cutoff = new Date(Date.now() - days * 86400000);
      where.listedAt = { gte: cutoff };
    }
  }

  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { address: { contains: params.q, mode: "insensitive" } },
      { neighbourhoodName: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ];
  }

  return where;
}

export function buildPropertyOrderBy(sort?: string): Prisma.PropertyOrderByWithRelationInput[] {
  // `id` breaks ties so pages never overlap or skip rows with equal sort values.
  const tieBreak: Prisma.PropertyOrderByWithRelationInput = { id: "asc" };
  switch (sort) {
    case "price_asc":
      return [{ price: "asc" }, tieBreak];
    case "price_desc":
      return [{ price: "desc" }, tieBreak];
    case "popular":
      return [{ viewCount: "desc" }, tieBreak];
    case "newest":
    default:
      return [{ listedAt: "desc" }, tieBreak];
  }
}

// ============================================================
// Admin payload → Prisma data (domain types → DB primitives)
// ============================================================
const slugify = (s: string) =>
  (s || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export { slugify };

const flag = (v: unknown) => (v === true || v === 1 || v === "true" ? 1 : 0);
const json = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v ?? []));

/** Convert a (partial) admin payload into Prisma Property data. Only keys present are included. */
export function propertyInputToData(body: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  const copy = [
    "slug", "title", "description", "currency", "type", "propertyType", "city",
    "neighbourhood", "neighbourhoodName", "address", "floorplan", "agentId",
    "status", "devStatus", "developer", "completionDate",
  ];
  for (const k of copy) if (body[k] !== undefined) out[k] = body[k];
  for (const k of ["price", "beds", "baths", "sqft", "floor", "totalFloors", "percentSold"]) {
    if (body[k] !== undefined && body[k] !== null && body[k] !== "") out[k] = Number(body[k]);
  }
  for (const k of ["furnished", "parking", "garden", "petFriendly", "newBuild", "isFeatured"]) {
    if (body[k] !== undefined) out[k] = flag(body[k]);
  }
  for (const k of ["images", "features", "nearbyAmenities", "paymentPlan"]) {
    if (body[k] !== undefined) out[k] = json(body[k]);
  }
  return out;
}
