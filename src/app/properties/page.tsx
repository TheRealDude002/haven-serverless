"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  ArrowRight,
  Heart,
  GitCompare,
  Share2,
  Bed,
  Bath,
  Maximize2,
} from "lucide-react";
import { cn, fakeDelay, CITY_LABELS, PROPERTY_TYPE_LABELS, LISTING_TYPE_LABELS, formatListedLabel } from "@/lib/utils";
import { useFormat, useShortlistStore, useCompareStore } from "@/store";
import type { Property } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyCardSkeleton } from "@/components/property/PropertyCardSkeleton";
import { HavenSelect } from "@/components/ui/haven-select";
import { toast } from "sonner";
import { apiUrl } from "@/lib/api";

interface Filters {
  q: string;
  type: string;
  city: string;
  propertyType: string;
  beds: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
  baths: string;
  furnished: boolean;
  parking: boolean;
  garden: boolean;
  petFriendly: boolean;
  newBuild: boolean;
}

const DEFAULT_FILTERS: Filters = {
  q: "", type: "", city: "", propertyType: "", beds: "", sort: "newest",
  minPrice: "", maxPrice: "", baths: "",
  furnished: false, parking: false, garden: false, petFriendly: false, newBuild: false,
};

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-background py-32 text-center">
          <div className="haven-skeleton mx-auto h-8 w-64 rounded" />
        </div>
      }
    >
      <PropertiesPageContent />
    </Suspense>
  );
}

function PropertiesPageContent() {
  const sp = useSearchParams();
  const [filters, setFilters] = useState<Filters>({
    ...DEFAULT_FILTERS,
    propertyType: sp.get("propertyType") ?? "",
    minPrice: sp.get("minPrice") ?? "",
    type: sp.get("type") ?? "",
  });
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);

  const buildQuery = useCallback(
    (f: Filters, p: number) => {
      const params = new URLSearchParams();
      if (f.q) params.set("q", f.q);
      if (f.type) params.set("type", f.type);
      if (f.city) params.set("city", f.city);
      if (f.propertyType) params.set("propertyType", f.propertyType);
      if (f.beds) params.set("beds", f.beds);
      if (f.baths) params.set("baths", f.baths);
      if (f.sort) params.set("sort", f.sort);
      if (f.minPrice) params.set("minPrice", f.minPrice);
      if (f.maxPrice) params.set("maxPrice", f.maxPrice);
      if (f.furnished) params.set("furnished", "true");
      if (f.parking) params.set("parking", "true");
      if (f.garden) params.set("garden", "true");
      if (f.petFriendly) params.set("petFriendly", "true");
      if (f.newBuild) params.set("newBuild", "true");
      params.set("page", String(p));
      params.set("limit", "12");
      return params.toString();
    },
    []
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      await fakeDelay();
      const res = await fetch(apiUrl(`/api/properties?${buildQuery(filters, page)}`));
      const json = await res.json();
      if (!alive) return;
      setResults(json.data ?? []);
      setTotal(json.total ?? 0);
      setPages(json.pages ?? 0);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [filters, page, buildQuery]);

  const update = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };

  const clearAll = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const activeChips: { label: string; key: keyof Filters }[] = [];
  if (filters.type) activeChips.push({ label: LISTING_TYPE_LABELS[filters.type] ?? filters.type, key: "type" });
  if (filters.city) activeChips.push({ label: CITY_LABELS[filters.city] ?? filters.city, key: "city" });
  if (filters.propertyType) activeChips.push({ label: PROPERTY_TYPE_LABELS[filters.propertyType] ?? filters.propertyType, key: "propertyType" });
  if (filters.beds) activeChips.push({ label: `${filters.beds}+ beds`, key: "beds" });
  if (filters.furnished) activeChips.push({ label: "Furnished", key: "furnished" });
  if (filters.parking) activeChips.push({ label: "Parking", key: "parking" });
  if (filters.garden) activeChips.push({ label: "Garden", key: "garden" });
  if (filters.newBuild) activeChips.push({ label: "New Build", key: "newBuild" });

  return (
    <>
      <PageHero
        eyebrow="Browse"
        title="Properties"
        subtitle="Search our curated collection across Lagos, Abuja and Port Harcourt."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Properties" }]}
      />

      {/* Filter bar */}
      <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur lg:top-20">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={filters.q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search by title, address, neighbourhood..."
                className="w-full rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
              />
            </div>
            <HavenSelect
              ariaLabel="Filter by city"
              value={filters.city}
              onChange={(v) => update({ city: v })}
              placeholder="All Cities"
              options={[
                { value: "", label: "All Cities" },
                ...Object.entries(CITY_LABELS).map(([v, l]) => ({ value: v, label: l })),
              ]}
              className="w-auto min-w-[130px]"
            />
            <HavenSelect
              ariaLabel="Filter by property type"
              value={filters.propertyType}
              onChange={(v) => update({ propertyType: v })}
              placeholder="Any Type"
              options={[
                { value: "", label: "Any Type" },
                ...Object.entries(PROPERTY_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l })),
              ]}
              className="w-auto min-w-[130px]"
            />
            <HavenSelect
              ariaLabel="Filter by bedrooms"
              value={filters.beds}
              onChange={(v) => update({ beds: v })}
              placeholder="Any Beds"
              options={[
                { value: "", label: "Any Beds" },
                { value: "1", label: "1+" },
                { value: "2", label: "2+" },
                { value: "3", label: "3+" },
                { value: "4", label: "4+" },
                { value: "5", label: "5+" },
              ]}
              className="w-auto min-w-[110px]"
            />
            <HavenSelect
              ariaLabel="Sort results"
              value={filters.sort}
              onChange={(v) => update({ sort: v })}
              options={SORTS.map((s) => ({ value: s.value, label: s.label }))}
              className="w-auto min-w-[150px]"
            />
            <button
              onClick={() => setAdvancedOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm text-foreground transition-colors hover:border-gold"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>

          {activeChips.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {activeChips.map((c) => (
                <button
                  key={c.key}
                  onClick={() => update({ [c.key]: c.key === "furnished" || c.key === "parking" || c.key === "garden" || c.key === "petFriendly" || c.key === "newBuild" ? false : "" } as Partial<Filters>)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs text-gold transition-colors hover:bg-gold/20"
                >
                  {c.label} <X className="h-3 w-3" />
                </button>
              ))}
              <button onClick={clearAll} className="text-xs text-gold hover:underline">
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="bg-background py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {loading ? "Searching..." : `${total} propert${total === 1 ? "y" : "ies"} found`}
            </p>
            <div className="flex items-center gap-1 rounded-full border border-border p-1">
              <button
                onClick={() => setView("grid")}
                aria-label="Grid view"
                className={cn("flex h-8 w-8 items-center justify-center rounded-full transition-colors", view === "grid" ? "bg-muted text-foreground" : "text-muted-foreground")}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView("list")}
                aria-label="List view"
                className={cn("flex h-8 w-8 items-center justify-center rounded-full transition-colors", view === "list" ? "bg-muted text-foreground" : "text-muted-foreground")}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {view === "grid" ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
                : results.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          ) : (
            <div className="space-y-4">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="haven-skeleton h-48 rounded-2xl" />
                  ))
                : results.map((p) => <ListCard key={p.id} property={p} />)}
            </div>
          )}

          {!loading && results.length === 0 && (
            <div className="py-20 text-center">
              <p className="font-display text-2xl text-foreground">No properties found</p>
              <p className="mt-2 text-sm text-muted-foreground">Try adjusting your filters.</p>
              <button onClick={clearAll} className="mt-4 text-sm text-gold hover:underline">
                Clear all filters
              </button>
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && !loading && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-full border border-border px-4 py-2 text-sm text-foreground transition-colors hover:border-gold disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: pages }).slice(0, 7).map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      "h-9 w-9 rounded-full text-sm transition-colors",
                      p === page ? "bg-gold text-white" : "border border-border text-foreground hover:border-gold"
                    )}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="rounded-full border border-border px-4 py-2 text-sm text-foreground transition-colors hover:border-gold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Advanced filters drawer */}
      {advancedOpen && (
        <div className="fixed inset-0 z-50 flex" onClick={() => setAdvancedOpen(false)}>
          <div className="absolute inset-0 bg-haven-slate-900/50 backdrop-blur-sm" />
          <motion.div
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 h-full w-full max-w-sm overflow-y-auto bg-background p-6 shadow-elevated"
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-2xl text-foreground">Filters</h3>
              <button onClick={() => setAdvancedOpen(false)} aria-label="Close filters" className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Listing Type</label>
                <div className="flex flex-wrap gap-2">
                  {["buy", "rent", "new-development"].map((t) => (
                    <button
                      key={t}
                      onClick={() => update({ type: filters.type === t ? "" : t })}
                      className={cn("rounded-full border px-3 py-1.5 text-sm transition-colors", filters.type === t ? "border-gold bg-gold text-white" : "border-border text-foreground hover:border-gold")}
                    >
                      {LISTING_TYPE_LABELS[t] ?? t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Price Range (₦)</label>
                <div className="flex gap-2">
                  <input type="number" placeholder="Min" value={filters.minPrice} onChange={(e) => update({ minPrice: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-gold focus:outline-none" />
                  <input type="number" placeholder="Max" value={filters.maxPrice} onChange={(e) => update({ maxPrice: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-gold focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Bathrooms</label>
                <HavenSelect
                  ariaLabel="Filter by bathrooms"
                  value={filters.baths}
                  onChange={(v) => update({ baths: v })}
                  placeholder="Any"
                  options={[
                    { value: "", label: "Any" },
                    { value: "1", label: "1+" },
                    { value: "2", label: "2+" },
                    { value: "3", label: "3+" },
                    { value: "4", label: "4+" },
                  ]}
                  triggerClassName="rounded-xl"
                />
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Features</label>
                {[
                  { key: "furnished", label: "Furnished" },
                  { key: "parking", label: "Parking" },
                  { key: "garden", label: "Garden / Outdoor" },
                  { key: "petFriendly", label: "Pet Friendly" },
                  { key: "newBuild", label: "New Build" },
                ].map((f) => (
                  <label key={f.key} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters[f.key as keyof Filters] as boolean}
                      onChange={(e) => update({ [f.key]: e.target.checked } as Partial<Filters>)}
                      className="h-4 w-4 rounded border-border accent-gold"
                    />
                    <span className="text-sm text-foreground">{f.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-3 pt-4">
                <button onClick={clearAll} className="flex-1 rounded-full border border-border py-2.5 text-sm text-foreground hover:border-gold">
                  Clear
                </button>
                <button onClick={() => setAdvancedOpen(false)} className="flex-1 rounded-full bg-gold py-2.5 text-sm font-medium text-white hover:bg-gold-dark">
                  Apply
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

function ListCard({ property }: { property: Property }) {
  const format = useFormat();
  const shortlisted = useShortlistStore((s) => s.has(property.id));
  const toggleShortlist = useShortlistStore((s) => s.toggle);
  const compared = useCompareStore((s) => s.has(property.id));
  const toggleCompare = useCompareStore((s) => s.toggle);
  const href = property.type === "new-development"
    ? `/listings/developments/${property.slug}`
    : `/listings/properties/${property.slug}`;

  const handleShortlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    toggleShortlist(property.id);
  };
  const handleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const res = toggleCompare(property.id);
    if (!res.ok) toast.error(res.reason ?? "Compare full");
  };

  return (
    <Link
      href={href}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated sm:flex-row"
    >
      <div className="relative h-48 overflow-hidden sm:h-auto sm:w-64 sm:flex-shrink-0">
        <img src={property.images[0]} alt={property.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground shadow backdrop-blur">
          {LISTING_TYPE_LABELS[property.type] ?? "Property"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="font-display text-2xl font-medium text-card-foreground">
              {format(property.price)}{property.type === "rent" && <span className="text-sm text-muted-foreground">/mo</span>}
            </div>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">{property.title}</p>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">{property.address}</p>
          </div>
          <div className="flex gap-1">
            <button onClick={handleShortlist} aria-label="Save to shortlist" className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-foreground hover:text-gold">
              <Heart className={cn("h-4 w-4", shortlisted && "fill-gold text-gold")} />
            </button>
            <button onClick={handleCompare} aria-label="Add to compare" className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-foreground hover:text-gold">
              <GitCompare className={cn("h-4 w-4", compared && "fill-gold text-gold")} />
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-4 text-sm text-card-foreground">
          <span className="inline-flex items-center gap-1.5"><Bed className="h-4 w-4 text-gold" /> {property.beds} bed</span>
          <span className="inline-flex items-center gap-1.5"><Bath className="h-4 w-4 text-gold" /> {property.baths} bath</span>
          <span className="inline-flex items-center gap-1.5"><Maximize2 className="h-4 w-4 text-gold" /> {property.sqft.toLocaleString()} sqft</span>
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{property.description.split("\n\n")[0]}</p>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <span className="text-xs text-muted-foreground">{formatListedLabel(property.listedAt)}</span>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-gold transition-all group-hover:gap-2">
            View Property <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
