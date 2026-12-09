"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";

export default function ListingsLandingPage() {
  return (
    <>
      <PageHero
        eyebrow="Browse"
        title="Listings"
        subtitle="Explore our curated collection of properties and new developments across eight global cities."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Listings" }]}
      />
      <section className="bg-background py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { href: "/properties", img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80", eyebrow: "Browse", title: "Properties", desc: "Search our full collection of apartments, houses, villas and penthouses across Lagos, New York, London, Dubai, Paris and more." },
              { href: "/developments", img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80", eyebrow: "Off-Plan & New Build", title: "Developments", desc: "Signature towers and boutique developments across our global markets, available off-plan with structured payment plans." },
            ].map((c, i) => (
              <motion.div key={c.href} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.4, delay: i * 0.08 }}>
                <Link href={c.href} className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated">
                  <div className="relative h-64 overflow-hidden">
                    <img src={c.img} alt={c.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-haven-slate-900/60 to-transparent" />
                    <div className="absolute bottom-4 left-4">
                      <span className="eyebrow text-gold">{c.eyebrow}</span>
                      <h2 className="font-display text-3xl text-white">{c.title}</h2>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-sm text-muted-foreground">{c.desc}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold transition-all group-hover:gap-2">Browse {c.title.toLowerCase()} <ArrowRight className="h-4 w-4" /></span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
