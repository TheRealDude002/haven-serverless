"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Target, Eye, Shield, MapPin, Heart, Building2, Clock, Users, Award, ArrowRight } from "lucide-react";
import { fakeDelay, CITY_LABELS } from "@/lib/utils";
import type { Agent } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { apiUrl } from "@/lib/api";
const TIMELINE = [
  { year: "2013", title: "Haven opens in Lagos", body: "Founded by a small team of advisers who believed prime property deserved a genuine private-client service." },
  { year: "2016", title: "Abuja office opens", body: "A second office brings Haven's model to the capital's diplomatic and government market." },
  { year: "2019", title: "New York & London", body: "Haven expands internationally with offices in Manhattan and Mayfair, serving diaspora and global clients." },
  { year: "2021", title: "Dubai & Paris", body: "Two further offices open — DIFC in Dubai and the 8th Arrondissement in Paris — completing our global footprint." },
  { year: "2022", title: "Haven AI launches", body: "Our proprietary matching engine pairs natural-language briefs with our curated listings across all eight cities." },
  { year: "2025", title: "12,000 clients served", body: "Haven passes 12,000 completed transactions with a 98% client satisfaction score." },
];

const VALUES = [
  { icon: Shield, title: "Discretion first", desc: "We never list a client, a brief or a viewing publicly. Every conversation is confidential by default." },
  { icon: MapPin, title: "Genuinely global", desc: "Eight cities, eight offices, one standard. Our advisers are local to every market we serve." },
  { icon: Heart, title: "Long relationships", desc: "We measure success in repeat clients and referrals, not transaction volume. Two thirds of our work comes from existing clients." },
];

const STATS = [
  { icon: Building2, value: "12,000+", label: "Transactions" },
  { icon: MapPin, value: "8", label: "Cities" },
  { icon: Clock, value: "12 yrs", label: "In market" },
  { icon: Users, value: "40+", label: "Advisers" },
];

const PRESS = ["FORBES AFRICA", "BUSINESS DAY", "NAIJALOG", "MONOCLE", "ROBB REPORT"];

export default function AboutPage() {
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/agents"));
      const json = await res.json();
      if (alive) setAgents(json.data ?? []);
    })();
    return () => { alive = false; };
  }, []);

  return (
    <>
      <PageHero
        eyebrow="Our Story"
        title="A modern agency built on an old-fashioned idea: service."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      {/* Story */}
      <section className="bg-background py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-4xl text-foreground">A global agency, locally rooted</h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              Haven was founded in 2013 on a simple conviction — that the most valuable homes are bought and sold by people who know their postcodes intimately, and who treat every client as a relationship rather than a transaction.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Twelve years on, that conviction has taken us from one Lagos office to eight cities across four continents, serving more than twelve thousand clients. We are still small by design. Our advisers are named, accountable and local. Our listings are physically inspected. And our technology — including Haven AI — exists to make the human part of the work better, not to replace it.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80" alt="Haven interior" loading="lazy" className="h-72 w-full rounded-2xl object-cover" />
            <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80" alt="Haven exterior" loading="lazy" className="mt-8 h-72 w-full rounded-2xl object-cover" />
            <img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80" alt="Abuja" loading="lazy" className="-mt-8 h-72 w-full rounded-2xl object-cover" />
            <img src="https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=800&q=80" alt="Lagos" loading="lazy" className="h-72 w-full rounded-2xl object-cover" />
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-muted py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-2">
          {[
            { icon: Target, title: "Our Mission", desc: "To make buying, selling and renting property a transparent, dignified and genuinely personal experience — for every client, every time." },
            { icon: Eye, title: "Our Vision", desc: "To be the world's most trusted real estate brand, known as much for the quality of our advice as for the calibre of the properties we represent." },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl bg-card p-8 shadow-card">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10"><c.icon className="h-5 w-5 text-gold" /></div>
              <h3 className="mt-4 font-display text-2xl text-card-foreground">{c.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-3xl px-6">
          <div className="mb-12 text-center">
            <span className="eyebrow text-gold">Milestones</span>
            <h2 className="mt-2 font-display text-3xl text-foreground">Twelve years, eight cities</h2>
          </div>
          <div className="relative">
            <div className="absolute bottom-0 left-4 top-0 w-px bg-border md:left-1/2 md:-translate-x-1/2" />
            <div className="space-y-12">
              {TIMELINE.map((t, i) => (
                <motion.div key={t.year} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.4 }} className={`relative pl-12 md:grid md:grid-cols-2 md:gap-12 ${i % 2 === 0 ? "" : "md:[direction:rtl]"}`}>
                  <div className="md:[direction:ltr]">
                    <div className="font-display text-3xl text-gold">{t.year}</div>
                    <h3 className="mt-1 font-display text-xl text-card-foreground">{t.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{t.body}</p>
                  </div>
                  <div className="absolute left-4 top-2 h-3 w-3 -translate-x-1/2 rounded-full bg-gold ring-4 ring-background md:left-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="border-y border-border bg-background py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <s.icon className="mx-auto h-6 w-6 text-gold" />
              <div className="mt-2 font-display text-3xl text-foreground">{s.value}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Values */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <span className="eyebrow text-gold">What We Believe</span>
            <h2 className="mt-2 font-display text-3xl text-foreground">Three principles, non-negotiable</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl bg-card p-8 text-center shadow-card">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10"><v.icon className="h-6 w-6 text-gold" /></div>
                <h3 className="mt-4 font-display text-xl text-card-foreground">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="eyebrow text-gold">Our People</span>
              <h2 className="mt-2 font-display text-3xl text-foreground">Meet the team</h2>
            </div>
            <Link href="/agents" className="inline-flex items-center gap-1 text-sm text-gold hover:gap-2 transition-all">
              View all advisers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {agents.slice(0, 3).map((a) => (
              <div key={a.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                <div className="h-56 overflow-hidden"><img src={a.photo} alt={a.name} loading="lazy" className="h-full w-full object-cover" /></div>
                <div className="p-5"><h3 className="font-display text-xl text-card-foreground">{a.name}</h3><p className="text-sm text-gold">{a.title}</p><p className="mt-1 text-sm text-muted-foreground">{CITY_LABELS[a.city]}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Press */}
      <section className="bg-background py-12">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground"><Award className="h-4 w-4 text-gold" /> As seen in</div>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {PRESS.map((p) => <span key={p} className="font-display text-2xl italic text-muted-foreground">{p}</span>)}
          </div>
        </div>
      </section>
    </>
  );
}
