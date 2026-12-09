"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Home, Tag, Key, Settings, TrendingUp, Briefcase,
  Shield, MapPin, Clock, Award, ArrowRight,
} from "lucide-react";
import { useUIStore } from "@/store";
import { PageHero } from "@/components/layout/PageHero";

const SERVICES = [
  { icon: Home, title: "Buying", desc: "From first viewing to handover, we represent your interests with local comparable data and seasoned negotiation." },
  { icon: Tag, title: "Selling", desc: "A bespoke marketing campaign — photography, film, print and PR — backed by our 12,000-strong buyer register." },
  { icon: Key, title: "Renting", desc: "Tenant finding, full management and corporate executive relocation across all eight cities." },
  { icon: Settings, title: "Property Management", desc: "Hands-off ownership: rent collection, maintenance, inspections and full reporting." },
  { icon: TrendingUp, title: "Investment Advisory", desc: "Data-led advice on off-plan, yield optimisation and portfolio construction across our global markets." },
  { icon: Briefcase, title: "Legal & Title", desc: "Governor's consent, C of O procurement and title verification — handled end-to-end by our in-house legal team." },
];

const PROCESS = [
  { num: "01", title: "Consult", desc: "We start with a conversation — your timeline, budget and must-haves." },
  { num: "02", title: "Curate", desc: "We shortlist properties that genuinely fit, not just what's on the portal." },
  { num: "03", title: "Transact", desc: "Offer, negotiation, due diligence and legal — managed end-to-end." },
  { num: "04", title: "Settle In", desc: "Keys, utilities, fit-out referrals and ongoing property management." },
];

const WHY = [
  { icon: Shield, title: "Verified Listings", desc: "Every property physically inspected before listing." },
  { icon: MapPin, title: "8 Cities", desc: "Across four continents, served by local specialists." },
  { icon: Clock, title: "24/7 Support", desc: "A named adviser reachable whenever you need them." },
  { icon: Award, title: "Top-Rated", desc: "Trusted by 12,000+ buyers and tenants since 2013." },
];

export default function ServicesPage() {
  const setContactOpen = useUIStore((s) => s.setContactOpen);

  return (
    <>
      <PageHero
        eyebrow="What We Do"
        title="Services"
        subtitle="From buying your first home to managing a portfolio — Haven brings private-client rigour to every transaction."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />

      {/* Services grid */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.4, delay: i * 0.06 }} className="rounded-2xl border border-border bg-card p-8 shadow-card transition-shadow hover:shadow-elevated">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
                  <s.icon className="h-6 w-6 text-gold" />
                </div>
                <h3 className="mt-4 font-display text-2xl text-card-foreground">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                <button onClick={() => setContactOpen(true)} className="mt-4 inline-flex items-center gap-1 text-sm text-gold hover:gap-2 transition-all">
                  Learn more <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <span className="eyebrow text-gold">How We Work</span>
            <h2 className="mt-2 font-display text-4xl text-foreground">A measured process</h2>
          </div>
          <div className="grid gap-8 lg:grid-cols-4">
            {PROCESS.map((p, i) => (
              <motion.div key={p.num} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.4, delay: i * 0.06 }} className="relative text-center">
                <div className="font-display text-5xl text-gold/30">{p.num}</div>
                <h3 className="mt-2 font-display text-xl text-card-foreground">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
                {i < PROCESS.length - 1 && <div className="absolute top-6 -right-4 hidden h-px w-8 bg-border lg:block" />}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <span className="eyebrow text-gold">Why Haven</span>
            <h2 className="mt-2 font-display text-4xl text-foreground">Why choose us</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => (
              <motion.div key={w.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.4, delay: i * 0.06 }} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
                  <w.icon className="h-6 w-6 text-gold" />
                </div>
                <h3 className="mt-4 font-display text-2xl text-card-foreground">{w.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{w.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-haven-slate-900 py-20 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-4xl text-white">Let&apos;s find your Haven together</h2>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/properties" className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-medium text-white hover:bg-gold-dark">
              Browse Properties <ArrowRight className="h-4 w-4" />
            </Link>
            <button onClick={() => setContactOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-haven-slate-900">
              Speak to an Adviser
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
