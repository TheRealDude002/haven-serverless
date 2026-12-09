"use client";

import * as React from "react";
import { Plus, X, Bed, Bath, Maximize2, MapPin, Calendar, Layers, Sofa, Car, TreePine, Sparkles, Check, Minus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCompareStore, useUIStore, useFormat } from "@/store";
import type { Property } from "@/types";
import {
  CITY_LABELS,
  formatListedLabel,
  scrollToId,
  cn,
} from "@/lib/utils";
import { apiUrl } from "@/lib/api";

interface CompareRow {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  render: (p: Property) => React.ReactNode;
}

export function CompareModal() {
  const compareOpen = useUIStore((s) => s.compareOpen);
  const setCompareOpen = useUIStore((s) => s.setCompareOpen);
  const ids = useCompareStore((s) => s.ids);
  const remove = useCompareStore((s) => s.remove);
  const format = useFormat();

  const [properties, setProperties] = React.useState<Property[]>([]);
  const [fetched, setFetched] = React.useState(false);

  React.useEffect(() => {
    if (!compareOpen) return;
    if (fetched) return;
    let cancelled = false;
    fetch(apiUrl("/api/properties?limit=60"))
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && Array.isArray(d.data)) {
          setProperties(d.data);
          setFetched(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [compareOpen, fetched]);

  const compared = ids
    .map((id) => properties.find((p) => p.id === id))
    .filter(Boolean) as Property[];

  // If removes bring count below 1, close modal.
  React.useEffect(() => {
    if (compareOpen && ids.length === 0) {
      setCompareOpen(false);
    }
  }, [compareOpen, ids.length, setCompareOpen]);

  const emptySlots = Math.max(0, 3 - compared.length);
  const totalCols = compared.length + emptySlots;
  // Desktop grid: 140px label column + equal-width property columns
  const gridTemplate = `140px repeat(${totalCols}, minmax(180px, 1fr))`;

  const rows: CompareRow[] = [
    {
      label: "Price",
      icon: Sparkles,
      render: (p) => (
        <span className="font-display text-lg text-card-foreground">
          {format(p.price)}
        </span>
      ),
    },
    {
      label: "Address",
      icon: MapPin,
      render: (p) => (
        <span className="text-muted-foreground text-sm">{p.address}</span>
      ),
    },
    {
      label: "City",
      icon: MapPin,
      render: (p) => (
        <span className="text-card-foreground text-sm">
          {CITY_LABELS[p.city] ?? p.city}
        </span>
      ),
    },
    { label: "Beds", icon: Bed, render: (p) => <span>{p.beds}</span> },
    { label: "Baths", icon: Bath, render: (p) => <span>{p.baths}</span> },
    {
      label: "Sqft",
      icon: Maximize2,
      render: (p) => <span>{p.sqft.toLocaleString()}</span>,
    },
    {
      label: "Floor",
      icon: Layers,
      render: (p) => (
        <span>
          {p.floor
            ? `${p.floor}${p.totalFloors ? `/${p.totalFloors}` : ""}`
            : "—"}
        </span>
      ),
    },
    {
      label: "Furnishing",
      icon: Sofa,
      render: (p) => <span>{p.furnished ? "Furnished" : "Unfurnished"}</span>,
    },
    {
      label: "Parking",
      icon: Car,
      render: (p) => (
        <span className="inline-flex items-center gap-1">
          {p.parking ? (
            <Check className="h-3.5 w-3.5 text-haven-success" />
          ) : (
            <Minus className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <span className="sr-only">{p.parking ? "Yes" : "No"}</span>
        </span>
      ),
    },
    {
      label: "Garden",
      icon: TreePine,
      render: (p) => (
        <span className="inline-flex items-center gap-1">
          {p.garden ? (
            <Check className="h-3.5 w-3.5 text-haven-success" />
          ) : (
            <Minus className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <span className="sr-only">{p.garden ? "Yes" : "No"}</span>
        </span>
      ),
    },
    {
      label: "New Build",
      icon: Sparkles,
      render: (p) => (
        <span className="inline-flex items-center gap-1">
          {p.newBuild ? (
            <Check className="h-3.5 w-3.5 text-haven-success" />
          ) : (
            <Minus className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <span className="sr-only">{p.newBuild ? "Yes" : "No"}</span>
        </span>
      ),
    },
    {
      label: "Listed",
      icon: Calendar,
      render: (p) => (
        <span className="text-muted-foreground">{formatListedLabel(p.listedAt)}</span>
      ),
    },
  ];

  return (
    <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
      <DialogContent
        showCloseButton
        className="max-w-6xl h-[90dvh] sm:h-[88vh] overflow-hidden p-0 rounded-2xl gap-0 flex flex-col w-[calc(100vw-1rem)] sm:w-auto mx-auto"
      >
        <DialogTitle className="sr-only">Compare properties</DialogTitle>
        <DialogDescription className="sr-only">
          Compare up to three properties side by side.
        </DialogDescription>

        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-border flex-shrink-0 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl text-card-foreground truncate">
              Compare Properties
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
              {compared.length > 0
                ? `${compared.length} of 3 selected`
                : "Up to 3 side by side"}
            </p>
          </div>
          {compared.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareOpen(false)}
              className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground flex-shrink-0"
              aria-label="Close compare"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Body — different layouts for mobile vs desktop */}
        <div className="flex-1 overflow-auto">
          {/* ─── MOBILE: stacked property cards ─── */}
          <div className="sm:hidden p-4 space-y-4">
            {compared.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                No properties to compare yet.
              </div>
            ) : (
              <>
                {compared.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-border bg-card overflow-hidden shadow-card"
                  >
                    {/* Image header */}
                    <div className="relative h-40 overflow-hidden bg-muted">
                      {p.images?.[0] && (
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => remove(p.id)}
                        aria-label={`Remove ${p.title} from comparison`}
                        className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/95 hover:bg-background text-foreground flex items-center justify-center shadow-card transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <span className="absolute bottom-2 left-2 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur">
                        {CITY_LABELS[p.city] ?? p.city}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="p-4 space-y-3">
                      <h3 className="font-display text-base text-card-foreground leading-snug line-clamp-2">
                        {p.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {p.address}
                      </p>
                      <p className="font-display text-xl text-card-foreground">
                        {format(p.price)}
                      </p>

                      {/* Stat pills */}
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-card-foreground">
                          <Bed className="h-3 w-3 text-gold" /> {p.beds} bed
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-card-foreground">
                          <Bath className="h-3 w-3 text-gold" /> {p.baths} bath
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-card-foreground">
                          <Maximize2 className="h-3 w-3 text-gold" /> {p.sqft.toLocaleString()} sqft
                        </span>
                      </div>

                      {/* Spec rows */}
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 pt-2 border-t border-border text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <Layers className="h-3 w-3" /> Floor
                          </dt>
                          <dd className="text-card-foreground font-medium">
                            {p.floor
                              ? `${p.floor}${p.totalFloors ? `/${p.totalFloors}` : ""}`
                              : "—"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <Sofa className="h-3 w-3" /> Furnished
                          </dt>
                          <dd className="text-card-foreground font-medium">
                            {p.furnished ? "Yes" : "No"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <Car className="h-3 w-3" /> Parking
                          </dt>
                          <dd className="text-card-foreground font-medium">
                            {p.parking ? "Yes" : "No"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <TreePine className="h-3 w-3" /> Garden
                          </dt>
                          <dd className="text-card-foreground font-medium">
                            {p.garden ? "Yes" : "No"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <Sparkles className="h-3 w-3" /> New Build
                          </dt>
                          <dd className="text-card-foreground font-medium">
                            {p.newBuild ? "Yes" : "No"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <Calendar className="h-3 w-3" /> Listed
                          </dt>
                          <dd className="text-card-foreground font-medium">
                            {formatListedLabel(p.listedAt)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                ))}

                {/* Empty slot — add another property */}
                {emptySlots > 0 && Array.from({ length: emptySlots }).map((_, i) => (
                  <button
                    key={`empty-card-${i}`}
                    type="button"
                    onClick={() => {
                      setCompareOpen(false);
                      setTimeout(() => scrollToId("properties"), 200);
                    }}
                    className="w-full h-32 rounded-xl border border-dashed border-border hover:border-gold hover:text-gold text-muted-foreground transition-colors flex flex-col items-center justify-center gap-2"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-xs font-medium">Add another property</span>
                    <span className="text-[10px] text-muted-foreground">
                      {emptySlots} slot{emptySlots === 1 ? "" : "s"} remaining
                    </span>
                  </button>
                ))}
              </>
            )}
          </div>

          {/* ─── DESKTOP: classic side-by-side table ─── */}
          <div className="hidden sm:block p-6">
            <div className="min-w-[640px]">
              {/* Image row with remove buttons + empty CTAs */}
              <div
                className="grid gap-4 mb-4"
                style={{ gridTemplateColumns: gridTemplate }}
              >
                <div />
                {compared.map((p) => (
                  <div key={p.id} className="relative">
                    <div className="h-32 w-full rounded-lg overflow-hidden bg-muted">
                      {p.images?.[0] && (
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(p.id)}
                      aria-label={`Remove ${p.title} from comparison`}
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-background/95 hover:bg-background text-foreground flex items-center justify-center shadow-card transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {Array.from({ length: emptySlots }).map((_, i) => (
                  <button
                    key={`empty-img-${i}`}
                    type="button"
                    onClick={() => {
                      setCompareOpen(false);
                      setTimeout(() => scrollToId("properties"), 200);
                    }}
                    aria-label="Add another property to compare"
                    className="h-32 rounded-lg border border-dashed border-border hover:border-gold hover:text-gold text-muted-foreground transition-colors flex flex-col items-center justify-center gap-2"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-xs">Add property</span>
                  </button>
                ))}
              </div>

              {/* Title row */}
              <div
                className="grid gap-4 pb-3 mb-2 border-b border-border"
                style={{ gridTemplateColumns: gridTemplate }}
              >
                <div className="eyebrow text-muted-foreground self-center">
                  Property
                </div>
                {compared.map((p) => (
                  <div key={p.id} className="min-w-0">
                    <p className="font-display text-base text-card-foreground leading-snug line-clamp-2">
                      {p.title}
                    </p>
                  </div>
                ))}
                {Array.from({ length: emptySlots }).map((_, i) => (
                  <div key={`empty-title-${i}`} />
                ))}
              </div>

              {/* Data rows */}
              {rows.map((row, idx) => (
                <div
                  key={row.label}
                  className={cn(
                    "grid gap-4 py-3 items-center",
                    idx !== 0 && "border-t border-border"
                  )}
                  style={{ gridTemplateColumns: gridTemplate }}
                >
                  <div className="eyebrow text-muted-foreground flex items-center gap-1.5">
                    <row.icon className="h-3.5 w-3.5" />
                    {row.label}
                  </div>
                  {compared.map((p) => (
                    <div key={p.id} className="text-sm text-card-foreground">
                      {row.render(p)}
                    </div>
                  ))}
                  {Array.from({ length: emptySlots }).map((_, i) => (
                    <div
                      key={`empty-${row.label}-${i}`}
                      className="text-muted-foreground/50 text-sm"
                    >
                      —
                    </div>
                  ))}
                </div>
              ))}

              {/* Bottom CTA row */}
              {emptySlots > 0 && (
                <div
                  className="grid gap-4 pt-6 mt-4 border-t border-border"
                  style={{ gridTemplateColumns: gridTemplate }}
                >
                  <div />
                  {compared.map((p) => (
                    <div key={`cta-fill-${p.id}`} />
                  ))}
                  {Array.from({ length: emptySlots }).map((_, i) => (
                    <Button
                      key={`cta-${i}`}
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setCompareOpen(false);
                        setTimeout(() => scrollToId("properties"), 200);
                      }}
                      className="border-border text-card-foreground hover:border-gold hover:text-gold"
                    >
                      <Plus className="h-4 w-4" />
                      Add another
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default CompareModal;