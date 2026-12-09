// ============================================================
// Haven — Shared TypeScript Types
// ============================================================

export type ListingType = "buy" | "rent" | "new-development";
export type PropertyType =
  | "apartment"
  | "house"
  | "villa"
  | "penthouse"
  | "studio"
  | "townhouse"
  | "commercial"
  | "land";
export type CityKey = "london" | "new-york" | "dubai";
export type PropertyStatus = "active" | "under-offer" | "sold" | "let";
export type DevStatus = "coming-soon" | "selling-now" | "sold-out";

export interface NearbyAmenity {
  type: string;
  name: string;
  distance: string;
  icon: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  type: ListingType;
  propertyType: PropertyType;
  city: CityKey;
  neighbourhood: string;
  neighbourhoodName: string;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  floor?: number;
  totalFloors?: number;
  furnished: boolean;
  parking: boolean;
  garden: boolean;
  petFriendly: boolean;
  newBuild: boolean;
  images: string[];
  floorplan?: string;
  features: string[];
  nearbyAmenities: NearbyAmenity[];
  agentId: string;
  isFeatured: boolean;
  viewCount: number;
  listedAt: string;
  status: PropertyStatus;
  devStatus?: DevStatus;
  developer?: string;
  percentSold?: number;
  completionDate?: string;
  paymentPlan?: { stage: string; percent: number; due: string }[];
}

export interface Agent {
  id: string;
  slug: string;
  name: string;
  title: string;
  city: CityKey;
  bio: string;
  photo: string;
  phone: string;
  email: string;
  languages: string[];
  specialisations: string[];
  yearsExperience: number;
  totalSales: number;
  avgSalePrice: number;
}

export interface Neighbourhood {
  id: string;
  slug: string;
  name: string;
  city: CityKey;
  image: string;
  avgPricePerSqft: number;
  priceTrendPct: number;
  trendUp: boolean;
  walkScore: number;
  transportLinks: string[];
  description: string;
  localGuide: {
    eating: string;
    shopping: string;
    schools: string;
    parks: string;
  };
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  thumbnail: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTimeMins: number;
  tags: string[];
}

export interface Faq {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  city: CityKey;
}

export interface EnquiryPayload {
  propertySlug?: string;
  propertyTitle?: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  viewingDate?: string;
  source?: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  cityOfInterest?: string;
  message: string;
}

export interface AiSuggestionMatch {
  id: string;
  reason: string;
}
export interface AiSuggestionResponse {
  matches: AiSuggestionMatch[];
  message: string;
  properties: Property[];
  degraded?: boolean;
}

export interface CurrencyRates {
  base: string;
  date: string;
  rates: Record<string, number>;
}
