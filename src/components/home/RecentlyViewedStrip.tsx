"use client";

import * as React from "react";
import { useRecentlyViewedStore } from "@/store";
import type { Property } from "@/types";
import { PropertyCard } from "@/components/property/PropertyCard";
import { apiUrl } from "@/lib/api";
interface RecentlyViewedStripProps {
  /** Optional pre-fetched properties. If omitted, the strip fetches internally. */
  properties?: Property[];
}

export function RecentlyViewedStrip({
  properties: propProperties,
}: RecentlyViewedStripProps) {
  const ids = useRecentlyViewedStore((s) => s.ids);
  const [internalProperties, setInternalProperties] = React.useState<Property[]>(
    []
  );
  const [fetched, setFetched] = React.useState(false);

  const hasExternalProps =
    Array.isArray(propProperties) && propProperties.length > 0;

  React.useEffect(() => {
    if (hasExternalProps) return;
    if (fetched) return;
    if (ids.length === 0) return;
    let cancelled = false;
    fetch(apiUrl("/api/properties?limit=60"))
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && Array.isArray(d.data)) {
          setInternalProperties(d.data);
          setFetched(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ids.length, hasExternalProps, fetched]);

  if (ids.length === 0) return null;

  const source = hasExternalProps ? propProperties! : internalProperties;
  if (source.length === 0) return null;

  // Preserve order from the store (most recent first).
  const items = ids
    .map((id) => source.find((p) => p.id === id))
    .filter(Boolean) as Property[];

  if (items.length === 0) return null;

  return (
    <section className="py-12 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-gold mb-2">Recently viewed</p>
            <h3 className="font-display text-2xl text-haven-slate-900">
              Pick up where you left off
            </h3>
          </div>
          <p className="text-sm text-haven-slate-500 hidden sm:block">
            {items.length} {items.length === 1 ? "property" : "properties"}
          </p>
        </div>
        <div className="flex gap-6 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
          {items.map((p) => (
            <div key={p.id} className="w-72 flex-shrink-0">
              <PropertyCard property={p} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default RecentlyViewedStrip;
