"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Footprints,
  Train,
  UtensilsCrossed,
  ShoppingBag,
  GraduationCap,
  Trees,
} from "lucide-react";
import { fakeDelay, CITY_LABELS } from "@/lib/utils";
import { useFormat } from "@/store";
import type { Neighbourhood, Property } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyCardSkeleton } from "@/components/property/PropertyCardSkeleton";
import { apiUrl } from "@/lib/api";

const GUIDE_ICONS = {
  eating: UtensilsCrossed,
  shopping: ShoppingBag,
  schools: GraduationCap,
  parks: Trees,
};

export default function NeighborhoodDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<Neighbourhood | null>(null);
  const [properties, setProperties] = useState<Property[] | null>(null);
  const format = useFormat();

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl(`/api/neighbourhoods/${slug}`));
      const json = await res.json();
      if (!alive) return;
      setData(json.data ?? null);
      setProperties(json.properties ?? []);
    })();
    return () => { alive = false; };
  }, [slug]);

  if (!data) {
    return (
      <div className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="haven-skeleton h-48 rounded-2xl" />
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero
        eyebrow={CITY_LABELS[data.city] ?? data.city}
        title={data.name}
        subtitle={data.description.split(".")[0] + "."}
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Neighbourhoods", href: "/neighborhoods" }, { label: data.name }]}
      />

      {/* Stats bar */}
      <div className="border-b border-border bg-background py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 md:grid-cols-4">
          <div className="text-center">
            <TrendingUp className="mx-auto h-6 w-6 text-gold" />
            <div className="mt-2 font-display text-3xl text-foreground">{format(data.avgPricePerSqft)}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Avg /sqft</div>
          </div>
          <div className="text-center">
            {data.trendUp ? <TrendingUp className="mx-auto h-6 w-6 text-haven-success" /> : <TrendingDown className="mx-auto h-6 w-6 text-haven-error" />}
            <div className={`mt-2 font-display text-3xl ${data.trendUp ? "text-haven-success" : "text-haven-error"}`}>{data.priceTrendPct}%</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Price Trend</div>
          </div>
          <div className="text-center">
            <Footprints className="mx-auto h-6 w-6 text-gold" />
            <div className="mt-2 font-display text-3xl text-foreground">{data.walkScore}<span className="text-lg text-muted-foreground">/100</span></div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Walk Score</div>
          </div>
          <div className="text-center">
            <Train className="mx-auto h-6 w-6 text-gold" />
            <div className="mt-2 font-display text-3xl text-foreground">{data.transportLinks.length}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Transport Links</div>
          </div>
        </div>
      </div>

      {/* Description */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="mb-6 font-display text-3xl text-foreground">About {data.name}</h2>
          <p className="leading-relaxed text-muted-foreground">{data.description}</p>
        </div>
      </section>

      {/* Local guide */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <span className="eyebrow text-gold">Local Guide</span>
            <h2 className="mt-2 font-display text-3xl text-foreground">Living in {data.name}</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(data.localGuide).map(([key, val]) => {
              const Icon = GUIDE_ICONS[key as keyof typeof GUIDE_ICONS] ?? Trees;
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.4 }}
                  className="rounded-2xl bg-card p-6 shadow-card"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10">
                    <Icon className="h-5 w-5 text-gold" />
                  </div>
                  <h3 className="mt-3 font-display text-xl capitalize text-card-foreground">{key}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{val}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Transport */}
      <section className="bg-background py-12">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-6 font-display text-2xl text-foreground">Transport Links</h2>
          <div className="flex flex-wrap gap-3">
            {data.transportLinks.map((t) => (
              <span key={t} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground">
                <Train className="h-4 w-4 text-gold" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Properties */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8">
            <span className="eyebrow text-gold">Available here</span>
            <h2 className="mt-2 font-display text-3xl text-foreground">Properties in {data.name}</h2>
          </div>
          {properties && properties.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
              <p className="text-muted-foreground">No properties currently listed in {data.name}.</p>
              <p className="mt-1 text-sm text-muted-foreground">Check back soon or speak to an adviser.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
