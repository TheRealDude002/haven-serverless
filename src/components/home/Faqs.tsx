"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import { fakeDelay, cn } from "@/lib/utils";
import { useUIStore } from "@/store";
import type { Faq } from "@/types";
import { apiUrl } from "@/lib/api";
const CATEGORIES = [
  "Buying",
  "Renting",
  "New Developments",
  "Mortgages",
  "International Buyers",
  "Working with Haven",
];

export function Faqs() {
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const [active, setActive] = useState<string>(CATEGORIES[0]);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/faqs"));
      const json = await res.json();
      if (alive) setFaqs(json.data ?? []);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const grouped = useMemo(() => {
    const map: Record<string, Faq[]> = {};
    for (const f of faqs ?? []) {
      (map[f.category] ||= []).push(f);
    }
    return map;
  }, [faqs]);

  const list = grouped[active] ?? [];

  return (
    <section id="faqs" className="py-24 bg-haven-parchment">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <span className="eyebrow text-gold">Good to know</span>
          <h2 className="font-display text-4xl md:text-5xl text-haven-slate-900 mt-3">
            Frequently Asked Questions
          </h2>
          <p className="text-haven-slate-600 mt-4 max-w-xl mx-auto">
            Detailed, jurisdiction-specific answers to the questions our clients
            ask most. Can&apos;t find what you need? Speak to an adviser.
          </p>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => {
                setActive(c);
                setOpenId(null);
              }}
              className={cn(
                "px-4 py-2 rounded-full text-sm transition-colors",
                active === c
                  ? "bg-haven-slate-900 text-white"
                  : "bg-white text-haven-slate-700 hover:border-gold border border-transparent"
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {!faqs
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-white haven-skeleton"
                />
              ))
            : list.map((f) => {
                const isOpen = openId === f.id;
                return (
                  <div
                    key={f.id}
                    className="rounded-xl bg-white shadow-card overflow-hidden border border-haven-slate-100"
                  >
                    <button
                      onClick={() => setOpenId(isOpen ? null : f.id)}
                      className="w-full flex items-center justify-between gap-4 p-5 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="flex items-start gap-3">
                        <HelpCircle className="h-5 w-5 text-gold mt-0.5 flex-shrink-0" />
                        <span className="font-medium text-haven-slate-900">
                          {f.question}
                        </span>
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-5 w-5 text-haven-slate-400 flex-shrink-0 transition-transform duration-300",
                          isOpen && "rotate-180 text-gold"
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-5 pl-13 text-haven-slate-600 leading-relaxed text-sm">
                            <span className="block pl-8">{f.answer}</span>
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <p className="text-haven-slate-600 mb-4">Still have questions?</p>
          <button
            onClick={() => useUIStore.getState().setContactOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold text-white hover:bg-haven-gold-dark transition-colors"
          >
            <MessageCircle className="h-4 w-4" /> Speak to an adviser
          </button>
        </div>
      </div>
    </section>
  );
}
