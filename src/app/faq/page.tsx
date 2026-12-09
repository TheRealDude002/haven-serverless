"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import { cn, fakeDelay } from "@/lib/utils";
import { useUIStore } from "@/store";
import type { Faq } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { apiUrl } from "@/lib/api";
const CATEGORIES = ["Buying", "Renting", "New Developments", "Mortgages", "Diaspora Buyers", "Working with Haven"];

export default function FaqPage() {
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const [active, setActive] = useState(CATEGORIES[0]);
  const [openId, setOpenId] = useState<string | null>(null);
  const setContactOpen = useUIStore((s) => s.setContactOpen);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/faqs"));
      const json = await res.json();
      if (alive) setFaqs(json.data ?? []);
    })();
    return () => { alive = false; };
  }, []);

  const grouped = useMemo(() => {
    const map: Record<string, Faq[]> = {};
    for (const f of faqs ?? []) (map[f.category] ||= []).push(f);
    return map;
  }, [faqs]);

  const list = grouped[active] ?? [];

  return (
    <>
      <PageHero
        eyebrow="Good to know"
        title="Frequently Asked Questions"
        subtitle="Detailed answers to the questions our clients ask most. Can't find what you need? Speak to an adviser."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
      />

      {/* Category tabs */}
      <div className="sticky top-16 z-30 border-b border-border bg-background/95 py-4 backdrop-blur lg:top-20">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 no-scrollbar">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => { setActive(c); setOpenId(null); }} className={cn("flex-shrink-0 rounded-full px-4 py-2 text-sm transition-colors", active === c ? "bg-foreground text-background" : "border border-border bg-card text-foreground hover:border-gold")}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-3xl space-y-3 px-6">
          {!faqs
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-xl bg-card haven-skeleton" />)
            : list.map((f) => {
                const isOpen = openId === f.id;
                return (
                  <div key={f.id} className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
                    <button onClick={() => setOpenId(isOpen ? null : f.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 p-5 text-left">
                      <span className="flex items-start gap-3">
                        <HelpCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-gold" />
                        <span className="font-medium text-card-foreground">{f.question}</span>
                      </span>
                      <ChevronDown className={cn("h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform duration-300", isOpen && "rotate-180 text-gold")} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="overflow-hidden">
                          <p className="pl-8 pb-5 pr-5 text-sm leading-relaxed text-muted-foreground">{f.answer}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-2xl text-foreground">Still have questions?</h2>
          <button onClick={() => setContactOpen(true)} className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-white hover:bg-gold-dark">
            <MessageCircle className="h-4 w-4" /> Speak to an adviser
          </button>
        </div>
      </section>
    </>
  );
}
