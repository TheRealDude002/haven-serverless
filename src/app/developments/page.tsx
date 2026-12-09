"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Building2, ArrowRight, FileCheck, CreditCard, Key, TrendingUp } from "lucide-react";
import { cn, fakeDelay, CITY_LABELS } from "@/lib/utils";
import { useFormat, useUIStore } from "@/store";
import type { Property } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyCardSkeleton } from "@/components/property/PropertyCardSkeleton";
import { apiUrl } from "@/lib/api";

const STATUS_LABELS: Record<string, string> = {
  "coming-soon": "Coming Soon",
  "selling-now": "Selling Now",
  "sold-out": "Sold Out",
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "selling-now", label: "Selling Now" },
  { id: "coming-soon", label: "Coming Soon" },
  { id: "sold-out", label: "Sold Out" },
  { id: "lagos", label: "Lagos" },
  { id: "abuja", label: "Abuja" },
  { id: "port-harcourt", label: "Port Harcourt" },
  { id: "new-york", label: "New York" },
  { id: "los-angeles", label: "Los Angeles" },
  { id: "london", label: "London" },
  { id: "dubai", label: "Dubai" },
  { id: "paris", label: "Paris" },
];

const PROCESS = [
  { icon: FileCheck, title: "Reserve", desc: "Secure your unit with an initial reservation payment." },
  { icon: CreditCard, title: "Stage Payments", desc: "Structured payments aligned to construction milestones." },
  { icon: Key, title: "Handover", desc: "Collect keys on completion with full title documentation." },
];

export default function DevelopmentsPage() {
  const [active, setActive] = useState("all");
  const [items, setItems] = useState<Property[] | null>(null);
  const format = useFormat();
  const setContactOpen = useUIStore((s) => s.setContactOpen);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const params = new URLSearchParams({ type: "new-development", limit: "30" });
      if (active !== "all") {
        if (["selling-now", "coming-soon", "sold-out"].includes(active)) params.set("devStatus", active);
        else params.set("city", active);
      }
      const res = await fetch(apiUrl((`/api/properties?${params}`)));
      const json = await res.json();
      if (alive) setItems(json.data ?? []);
    })();
    return () => { alive = false; };
  }, [active]);

  const featured = items?.slice(0, 3) ?? [];
  const underConstruction = items?.filter((p) => p.devStatus === "coming-soon").slice(0, 6) ?? [];
  const readyToMove = items?.filter((p) => p.devStatus === "selling-now" && (p.percentSold ?? 0) > 0).slice(0, 6) ?? [];

  return (
    <>
      <PageHero
        eyebrow="Off-Plan & New Build"
        title="New Developments"
        subtitle="Signature towers and boutique developments across our global markets — available off-plan with structured payment plans."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Developments" }]}
      />

      {/* Filter pills */}
      <div className="border-b border-border bg-background py-4">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 no-scrollbar">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setActive(f.id)}
              className={cn(
                "flex-shrink-0 rounded-full px-4 py-2 text-sm transition-colors",
                active === f.id ? "bg-foreground text-background" : "border border-border text-foreground hover:border-gold"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Featured developments */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8">
            <span className="eyebrow text-gold">Signature Schemes</span>
            <h2 className="mt-2 font-display text-3xl text-foreground">Featured Developments</h2>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {!items
              ? Array.from({ length: 3 }).map((_, i) => <PropertyCardSkeleton key={i} />)
              : featured.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    className="group overflow-hidden rounded-2xl border border-border bg-card shadow-elevated transition-shadow hover:shadow-hero-card"
                  >
                    <Link href={`/listings/developments/${p.slug}`} className="block">
                    <div className="relative h-64 overflow-hidden">
                      <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      {p.devStatus && (
                        <span className={cn("absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium shadow",
                          p.devStatus === "selling-now" && "bg-gold text-white",
                          p.devStatus === "coming-soon" && "bg-background/90 text-foreground backdrop-blur",
                          p.devStatus === "sold-out" && "bg-haven-slate-900 text-white")}>
                          {STATUS_LABELS[p.devStatus]}
                        </span>
                      )}
                      {p.completionDate && (
                        <span className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs text-foreground shadow backdrop-blur">
                          Completion {p.completionDate}
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Building2 className="h-3.5 w-3.5 text-gold" /> {p.developer ?? "Haven Developments"}
                      </div>
                      <h3 className="mt-1 font-display text-xl text-card-foreground">{p.title}</h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">{p.neighbourhoodName} · {CITY_LABELS[p.city]}</p>
                      <div className="mt-4 flex items-end justify-between">
                        <div>
                          <div className="text-xs text-muted-foreground">From</div>
                          <div className="font-display text-2xl text-card-foreground">{format(p.price)}</div>
                        </div>
                        {typeof p.percentSold === "number" && (
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <TrendingUp className="h-3.5 w-3.5 text-gold" /> {p.percentSold}% sold
                            </div>
                            <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                              <div className="h-full rounded-full bg-gold" style={{ width: `${p.percentSold}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    </Link>
                  </motion.div>
                ))}
          </div>
        </div>
      </section>

      {/* Under construction */}
      {underConstruction.length > 0 && (
        <section className="bg-muted py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8">
              <span className="eyebrow text-gold">Pipeline</span>
              <h2 className="mt-2 font-display text-3xl text-foreground">Under Construction</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {underConstruction.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Ready to move */}
      {readyToMove.length > 0 && (
        <section className="bg-background py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8">
              <span className="eyebrow text-gold">Available Now</span>
              <h2 className="mt-2 font-display text-3xl text-foreground">Ready to Move</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {readyToMove.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Investment CTA */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="eyebrow text-gold">Investment</span>
          <h2 className="mt-3 font-display text-3xl text-foreground">Investment Opportunities</h2>
          <p className="mt-4 text-muted-foreground">
            Our global off-plan markets offer some of the most attractive payment plans in a decade.
            Our advisers evaluate developer, location and exit strategy on every scheme we represent.
          </p>
          <button
            onClick={() => setContactOpen(true)}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-white hover:bg-gold-dark"
          >
            Speak to an Advisor <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Process */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <span className="eyebrow text-gold">How It Works</span>
            <h2 className="mt-2 font-display text-3xl text-foreground">The Off-Plan Process</h2>
          </div>
          <div className="grid gap-8 lg:grid-cols-3">
            {PROCESS.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="text-center"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
                  <p.icon className="h-6 w-6 text-gold" />
                </div>
                <div className="mt-3 font-display text-3xl text-gold/30">0{i + 1}</div>
                <h3 className="mt-1 font-display text-xl text-card-foreground">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
