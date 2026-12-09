"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, ArrowRight } from "lucide-react";
import { fakeDelay, CITY_LABELS } from "@/lib/utils";
import { useUIStore } from "@/store";
import type { Agent } from "@/types";
import { apiUrl } from "@/lib/api";
export function Agents() {
  const [agents, setAgents] = useState<Agent[] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/agents"));
      const json = await res.json();
      if (alive) setAgents(json.data ?? []);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section id="agents" className="py-24 bg-haven-off-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="eyebrow text-gold">Our People</span>
          <h2 className="font-display text-4xl md:text-5xl text-haven-slate-900 mt-3">
            Advisers who know their postcodes
          </h2>
          <p className="text-haven-slate-600 mt-4">
            Every Haven adviser lives in the city they sell. They are licensed
            locally, multilingual, and accountable for a single, named client
            relationship.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {!agents
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white shadow-card overflow-hidden"
                >
                  <div className="haven-skeleton h-64 w-full" />
                  <div className="p-5 space-y-3">
                    <div className="haven-skeleton h-5 w-2/3 rounded" />
                    <div className="haven-skeleton h-4 w-1/2 rounded" />
                    <div className="haven-skeleton h-4 w-3/4 rounded" />
                  </div>
                </div>
              ))
            : agents.map((a, i) => (
                <motion.article
                  key={a.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="rounded-2xl bg-white shadow-card overflow-hidden group"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={a.photo}
                      alt={a.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 left-3 text-xs px-3 py-1 rounded-full bg-white/95 text-haven-slate-900 shadow">
                      {CITY_LABELS[a.city]}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl text-haven-slate-900">
                      {a.name}
                    </h3>
                    <p className="text-sm text-gold mt-0.5">{a.title}</p>
                    <p className="text-sm text-haven-slate-600 mt-3 line-clamp-3">
                      {a.bio}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {a.specialisations.slice(0, 2).map((s) => (
                        <span
                          key={s}
                          className="text-xs px-2.5 py-1 rounded-full bg-haven-parchment text-haven-slate-700"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2 text-center border-t border-haven-slate-100 pt-4">
                      <div>
                        <div className="font-display text-lg text-haven-slate-900">
                          {a.yearsExperience}
                        </div>
                        <div className="text-xs text-haven-slate-500">years</div>
                      </div>
                      <div>
                        <div className="font-display text-lg text-haven-slate-900">
                          {a.totalSales}
                        </div>
                        <div className="text-xs text-haven-slate-500">sales</div>
                      </div>
                      <div>
                        <div className="font-display text-lg text-haven-slate-900">
                          {a.languages.length}
                        </div>
                        <div className="text-xs text-haven-slate-500">
                          languages
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                      <a
                        href={`tel:${a.phone.replace(/\s/g, "")}`}
                        aria-label={`Call ${a.name}`}
                        className="inline-flex items-center gap-1.5 text-xs text-haven-slate-600 hover:text-gold transition-colors"
                      >
                        <Phone className="h-3.5 w-3.5" /> {a.phone}
                      </a>
                    </div>
                    <a
                      href={`mailto:${a.email}`}
                      className="mt-1 inline-flex items-center gap-1.5 text-xs text-haven-slate-600 hover:text-gold transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" /> {a.email}
                    </a>
                  </div>
                </motion.article>
              ))}
        </div>

        <div className="text-center mt-12">
          <button
            onClick={() => useUIStore.getState().setContactOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gold text-gold hover:bg-gold hover:text-white transition-colors"
          >
            Speak to an adviser <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
