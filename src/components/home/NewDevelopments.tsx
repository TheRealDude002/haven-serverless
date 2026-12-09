"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, ArrowRight, TrendingUp } from "lucide-react";
import { cn, fakeDelay, formatListedLabel } from "@/lib/utils";
import { useFormat } from "@/store";
import { useUIStore } from "@/store";
import type { Property } from "@/types";
import { PropertyCardSkeleton } from "@/components/property/PropertyCardSkeleton";
import { PropertyCard } from "@/components/property/PropertyCard";
import { apiUrl } from "@/lib/api";
const STATUS_LABELS: Record<string, string> = {
  "coming-soon": "Coming Soon",
  "selling-now": "Selling Now",
  "sold-out": "Sold Out",
};

export function NewDevelopments() {
  const [items, setItems] = useState<Property[] | null>(null);
  const format = useFormat();
  const openDetail = useUIStore((s) => s.openDetail);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/properties?type=new-development&limit=3"));
      const json = await res.json();
      if (alive) setItems(json.data ?? []);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section id="developments" className="py-24 bg-haven-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <span className="eyebrow text-gold">Off-Plan & New Build</span>
            <h2 className="font-display text-4xl md:text-5xl text-white mt-3">
              New Developments
            </h2>
            <p className="text-haven-slate-300 max-w-xl mt-4">
              Signature towers and boutique developments across our global markets,
              available off-plan with structured payment plans and full developer
              due diligence.
            </p>
          </div>
          <button
            onClick={() => {
              const el = document.getElementById("properties");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center gap-2 text-gold hover:gap-3 transition-all"
          >
            View all developments <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {!items
            ? Array.from({ length: 3 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))
            : items.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="rounded-2xl bg-white text-haven-slate-900 shadow-elevated overflow-hidden group cursor-pointer"
                  onClick={() => openDetail(p.slug)}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    {p.devStatus && (
                      <span
                        className={cn(
                          "absolute top-3 left-3 text-xs px-3 py-1 rounded-full shadow",
                          p.devStatus === "selling-now" &&
                            "bg-gold text-white",
                          p.devStatus === "coming-soon" &&
                            "bg-white/95 text-haven-slate-900",
                          p.devStatus === "sold-out" &&
                            "bg-haven-slate-900 text-white"
                        )}
                      >
                        {STATUS_LABELS[p.devStatus]}
                      </span>
                    )}
                    {p.completionDate && (
                      <span className="absolute bottom-3 left-3 text-xs px-3 py-1 rounded-full bg-white/90 text-haven-slate-900 shadow">
                        Completion {p.completionDate}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-haven-slate-500 mb-2">
                      <Building2 className="h-3.5 w-3.5 text-gold" />
                      {p.developer ?? "Haven Developments"}
                    </div>
                    <h3 className="font-display text-xl text-haven-slate-900 leading-snug">
                      {p.title}
                    </h3>
                    <p className="text-sm text-haven-slate-600 mt-1">
                      {p.neighbourhoodName} · {p.city === "london" ? "London" : p.city === "new-york" ? "New York" : "Dubai"}
                    </p>
                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <div className="text-xs text-haven-slate-500">From</div>
                        <div className="font-display text-2xl text-haven-slate-900">
                          {format(p.price)}
                        </div>
                      </div>
                      {typeof p.percentSold === "number" && (
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-xs text-haven-slate-500">
                            <TrendingUp className="h-3.5 w-3.5 text-gold" />
                            {p.percentSold}% sold
                          </div>
                          <div className="mt-1 h-1.5 w-24 bg-haven-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gold rounded-full"
                              style={{ width: `${p.percentSold}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-4 border-t border-haven-slate-100 flex items-center justify-between">
                      <span className="text-xs text-haven-slate-500">
                        {formatListedLabel(p.listedAt)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm text-gold group-hover:gap-2 transition-all">
                        View <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
}
