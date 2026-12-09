import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================================
// Fake delay — makes skeleton loaders feel earned (premium UX)
// ============================================================
export const fakeDelay = (min = 400, max = 900) =>
  new Promise<void>((res) =>
    setTimeout(res, Math.floor(Math.random() * (max - min + 1)) + min)
  );

// ============================================================
// Currency formatting — uses store rates at runtime on client
// ============================================================
export const CURRENCY_META: Record<
  string,
  { symbol: string; code: string; label: string; flag: string; locale: string }
> = {
  USD: { symbol: "$", code: "USD", label: "US Dollar", flag: "US", locale: "en-US" },
  NGN: { symbol: "₦", code: "NGN", label: "Nigerian Naira", flag: "NG", locale: "en-NG" },
  GBP: { symbol: "£", code: "GBP", label: "British Pound", flag: "GB", locale: "en-GB" },
  EUR: { symbol: "€", code: "EUR", label: "Euro", flag: "EU", locale: "fr-FR" },
  AED: { symbol: "AED", code: "AED", label: "UAE Dirham", flag: "AE", locale: "en-AE" },
  CAD: { symbol: "C$", code: "CAD", label: "Canadian Dollar", flag: "CA", locale: "en-CA" },
};

// Fallback static rates (USD base) — used if frankfurter.app is unreachable.
export const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  NGN: 1500,
  GBP: 0.79,
  EUR: 0.92,
  AED: 3.67,
  CAD: 1.37,
};

export function convertFromBase(
  baseAmount: number,
  currency: string,
  rates: Record<string, number>
): number {
  const rate = rates[currency] ?? 1;
  return baseAmount * rate;
}

export function formatPrice(
  baseAmount: number,
  currency: string,
  rates: Record<string, number>
): string {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD;
  const converted = convertFromBase(baseAmount, currency, rates);
  const fractionDigits = 0; // whole numbers for premium feel
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: meta.code,
      maximumFractionDigits: fractionDigits,
      minimumFractionDigits: fractionDigits,
    }).format(converted);
  } catch {
    return `${meta.symbol}${Math.round(converted).toLocaleString()}`;
  }
}

// ============================================================
// Slug + date helpers
// ============================================================
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function daysSince(iso: string): number {
  const then = new Date(iso).getTime();
  const now = Date.now();
  return Math.max(0, Math.floor((now - then) / (1000 * 60 * 60 * 24)));
}

export function formatListedLabel(iso: string): string {
  const d = daysSince(iso);
  if (d < 1) return "Listed today";
  if (d < 7) return "New";
  if (d === 7) return "1 week ago";
  if (d < 30) return `${d} days ago`;
  const months = Math.floor(d / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
}

// ============================================================
// City display labels
// ============================================================
export const CITY_LABELS: Record<string, string> = {
  lagos: "Lagos",
  abuja: "Abuja",
  "port-harcourt": "Port Harcourt",
  "new-york": "New York",
  "los-angeles": "Los Angeles",
  london: "London",
  dubai: "Dubai",
  paris: "Paris",
};

export const NEIGHBOURHOOD_LABELS: Record<string, string> = {
  ikoyi: "Ikoyi",
  lekki: "Lekki",
  "victoria-island": "Victoria Island",
  maitama: "Maitama",
  asokoro: "Asokoro",
  "gra-port-harcourt": "GRA Port Harcourt",
  "ibadan-north": "Ibadan North",
};

export const PROPERTY_TYPE_LABELS: Record<string, string> = {
  apartment: "Apartment",
  house: "House",
  villa: "Villa",
  penthouse: "Penthouse",
  studio: "Studio",
  townhouse: "Townhouse",
  commercial: "Commercial",
  land: "Land",
};

export const LISTING_TYPE_LABELS: Record<string, string> = {
  buy: "For Sale",
  rent: "To Rent",
  "new-development": "New Development",
};

// ============================================================
// Scroll helpers
// ============================================================
export function scrollToId(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
