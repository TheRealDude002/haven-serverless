"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Footprints, ArrowRight } from "lucide-react";
import { fakeDelay, CITY_LABELS } from "@/lib/utils";
import { useFormat } from "@/store";
import type { Neighbourhood } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { apiUrl } from "@/lib/api";
export default function NeighborhoodsPage() {
  const [items, setItems] = useState<Neighbourhood[] | null>(null);
  const format = useFormat();

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/neighbourhoods"));
      const json = await res.json();
      if (alive) setItems(json.data ?? []);
    })();
    return () => { alive = false; };
  }, []);

  const grouped = (items ?? []).reduce<Record<string, Neighbourhood[]>>((acc, n) => {
    (acc[n.city] ||= []).push(n);
    return acc;
  }, {});

  return (
    <>
      <PageHero
        eyebrow="Explore by Location"
        title="Neighbourhoods"
        subtitle="Discover our most coveted addresses across eight global cities — from Mayfair's leafy prestige to Palm Jumeirah's waterfront growth."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Neighbourhoods" }]}
      />

      {items === null ? (
        <div className="bg-background py-16">
          <div className="mx-auto grid max-w-7xl gap-6 px-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="haven-skeleton h-56 w-full" />
                <div className="space-y-3 p-5">
                  <div className="haven-skeleton h-5 w-2/3 rounded" />
                  <div className="haven-skeleton h-4 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        Object.entries(grouped).map(([city, neighs], ci) => (
          <section key={city} className={ci % 2 === 0 ? "bg-background py-16" : "bg-muted py-16"}>
            <div className="mx-auto max-w-7xl px-6">
              <div className="mb-8">
                <span className="eyebrow text-gold">{CITY_LABELS[city] ?? city}</span>
                <h2 className="mt-2 font-display text-3xl text-foreground">Explore {CITY_LABELS[city] ?? city}</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {neighs.map((n, i) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.4, delay: i * 0.06 }}
                  >
                    <Link
                      href={`/neighborhoods/${n.slug}`}
                      className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated"
                    >
                      <div className="relative h-56 overflow-hidden">
                        <img src={n.image} alt={n.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-haven-slate-900/80 to-transparent" />
                        <div className="absolute bottom-4 left-4">
                          <span className="eyebrow text-gold">{CITY_LABELS[n.city]}</span>
                          <h3 className="font-display text-2xl text-white">{n.name}</h3>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div>
                            <div className="font-display text-lg text-card-foreground">{format(n.avgPricePerSqft)}</div>
                            <div className="text-xs text-muted-foreground">/sqft</div>
                          </div>
                          <div>
                            <div className={`inline-flex items-center gap-1 font-display text-lg ${n.trendUp ? "text-haven-success" : "text-haven-error"}`}>
                              {n.trendUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                              {n.priceTrendPct}%
                            </div>
                            <div className="text-xs text-muted-foreground">trend</div>
                          </div>
                          <div>
                            <div className="inline-flex items-center gap-1 font-display text-lg text-card-foreground">
                              <Footprints className="h-4 w-4 text-gold" />{n.walkScore}
                            </div>
                            <div className="text-xs text-muted-foreground">walk</div>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                          <span className="text-sm text-muted-foreground">{n.transportLinks.length} transport links</span>
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-gold transition-all group-hover:gap-2">
                            Explore <ArrowRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        ))
      )}
    </>
  );
}
