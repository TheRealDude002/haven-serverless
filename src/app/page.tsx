"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, animate } from "framer-motion";
import {
  Search,
  ArrowRight,
  Building2,
  Home as HomeIcon,
  Crown,
  Briefcase,
  Shield,
  MapPin,
  Clock,
  Award,
  Bed,
  Bath,
  Maximize2,
} from "lucide-react";
import { fakeDelay, scrollToId } from "@/lib/utils";
import { useFormat, useUIStore } from "@/store";
import type { Property } from "@/types";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyCardSkeleton } from "@/components/property/PropertyCardSkeleton";
import { HavenSelect } from "@/components/ui/haven-select";
import { apiUrl } from "@/lib/api";

const HERO_BG =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80";

const TABS = [
  { id: "buy", label: "Buy" },
  { id: "rent", label: "Rent" },
  { id: "new-development", label: "New Developments" },
] as const;

const CATEGORIES = [
  {
    icon: Building2,
    title: "Apartments",
    count: "24 listings",
    href: "/properties?propertyType=apartment",
  },
  {
    icon: HomeIcon,
    title: "Houses",
    count: "18 listings",
    href: "/properties?propertyType=house",
  },
  {
    icon: Crown,
    title: "Luxury Collection",
    count: "12 listings",
    href: "/properties?minPrice=500000000",
  },
  {
    icon: Briefcase,
    title: "Commercial",
    count: "6 listings",
    href: "/properties?propertyType=commercial",
  },
];

const STATS = [
  { value: 2400, suffix: "+", label: "Properties" },
  { value: 8, suffix: "", label: "Cities" },
  { value: 12, suffix: "", label: "Years" },
];

const WHY = [
  { icon: Shield, title: "Verified Listings", desc: "Every property physically inspected before listing." },
  { icon: MapPin, title: "8 Cities", desc: "Across four continents, served by local specialists." },
  { icon: Clock, title: "24/7 Support", desc: "A named adviser reachable whenever you need them." },
  { icon: Award, title: "Top-Rated", desc: "Trusted by 12,000+ buyers and tenants since 2013." },
];

const BAR_STATS = [
  { icon: Building2, value: "12,000+", label: "Transactions" },
  { icon: MapPin, value: "8", label: "Cities" },
  { icon: Clock, value: "12 yrs", label: "In market" },
  { icon: Award, value: "40+", label: "Advisers" },
];

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate(v) {
        node.textContent = Math.round(v).toLocaleString() + suffix;
      },
    });
    return () => controls.stop();
  }, [to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

export default function HomePage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("buy");
  const [featured, setFeatured] = useState<Property[] | null>(null);
  const [heroCard, setHeroCard] = useState<Property | null>(null);
  const [propertyType, setPropertyType] = useState("any");
  const format = useFormat();
  const setContactOpen = useUIStore((s) => s.setContactOpen);
  const heroHref = heroCard
    ? heroCard.type === "new-development"
      ? `/listings/developments/${heroCard.slug}`
      : `/listings/properties/${heroCard.slug}`
    : "/properties";

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/properties/featured"));
      const json = await res.json();
      if (!alive) return;
      setFeatured(json.data ?? []);
      setHeroCard(json.data?.[0] ?? null);
    })();
    return () => { alive = false; };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToId("featured");
  };

  return (
    <>
      {/* ===== HERO + SEARCH ===== */}
      <section id="top" className="relative flex min-h-[640px] h-screen w-full items-center overflow-hidden">
        <div className="absolute inset-0 animate-slow-zoom">
          <img src={HERO_BG} alt="Luxury Haven property" className="h-full w-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-haven-slate-900/55" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-32 pb-20">
          <div className="grid h-full items-center gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <p className="eyebrow text-gold">LAGOS · NEW YORK · LONDON · DUBAI · PARIS · LOS ANGELES</p>
              <h1 className="mt-4 font-display text-6xl font-light leading-[1.05] text-white md:text-7xl">
                Find Your
                <br />
                <span className="italic text-gold">Haven</span>
              </h1>
              <p className="mt-6 max-w-md text-lg text-white/70">
                Premium properties across the world's most sought-after cities.
              </p>

              <form onSubmit={handleSearch} className="mt-8 w-full max-w-xl rounded-2xl bg-background/95 p-2 shadow-hero-card backdrop-blur">
                <div className="mb-2 flex items-center gap-1 px-1">
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        tab === t.id ? "bg-gold text-white" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    placeholder="City, neighbourhood, or address"
                    className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
                  />
                  <HavenSelect
                    ariaLabel="Property type"
                    value={propertyType}
                    onChange={setPropertyType}
                    options={[
                      { value: "any", label: "Any" },
                      { value: "apartment", label: "Apartment" },
                      { value: "house", label: "House" },
                      { value: "villa", label: "Villa" },
                      { value: "penthouse", label: "Penthouse" },
                      { value: "studio", label: "Studio" },
                      { value: "townhouse", label: "Townhouse" },
                    ]}
                    className="w-full sm:w-auto"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gold-dark"
                  >
                    <Search className="h-4 w-4" /> Search
                  </button>
                </div>
              </form>

              <div className="mt-10 flex gap-10">
                {STATS.map((s) => (
                  <div key={s.label}>
                    <div className="font-display text-4xl font-light text-white">
                      <Counter to={s.value} suffix={s.suffix} />
                    </div>
                    <div className="eyebrow text-white/60">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column — floating featured property card */}
            <div className="hidden lg:col-span-2 lg:block">
              <motion.div
                initial={{ opacity: 0, rotate: -2, y: 20 }}
                animate={{ opacity: 1, rotate: 0, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
                className="group overflow-hidden rounded-2xl bg-white shadow-hero-card"
              >
                <Link href={heroHref} className="block">
                {heroCard ? (
                  <>
                    <div className="relative h-44 overflow-hidden">
                      <img src={heroCard.images[0]} alt={heroCard.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-medium text-white shadow">
                        Recently Added
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="font-display text-2xl font-medium text-haven-slate-900">
                        {format(heroCard.price)}{heroCard.type === "rent" && <span className="text-sm text-haven-slate-500">/mo</span>}
                      </div>
                      <p className="mt-1 truncate text-sm text-haven-slate-600">{heroCard.title}</p>
                      <p className="truncate text-xs text-haven-slate-500">{heroCard.neighbourhoodName}</p>
                      <div className="mt-3 flex items-center gap-3 text-xs text-haven-slate-700">
                        <span className="inline-flex items-center gap-1"><Bed className="h-3.5 w-3.5 text-gold" /> {heroCard.beds}</span>
                        <span className="inline-flex items-center gap-1"><Bath className="h-3.5 w-3.5 text-gold" /> {heroCard.baths}</span>
                        <span className="inline-flex items-center gap-1"><Maximize2 className="h-3.5 w-3.5 text-gold" /> {heroCard.sqft.toLocaleString()}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-haven-slate-100 pt-2">
                        <span className="text-xs font-medium text-gold">View Property</span>
                        <ArrowRight className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="haven-skeleton h-44 w-full" />
                    <div className="p-4">
                      <div className="haven-skeleton h-7 w-2/3 rounded" />
                      <div className="haven-skeleton mt-2 h-4 w-3/4 rounded" />
                      <div className="haven-skeleton mt-1 h-3 w-1/2 rounded" />
                      <div className="mt-3 flex gap-3">
                        <div className="haven-skeleton h-4 w-12 rounded" />
                        <div className="haven-skeleton h-4 w-12 rounded" />
                        <div className="haven-skeleton h-4 w-12 rounded" />
                      </div>
                      <div className="haven-skeleton mt-3 h-4 w-2/3 rounded" />
                    </div>
                  </>
                )}
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURED PROPERTIES ===== */}
      <section id="featured" className="py-24 bg-background">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12">
            <span className="eyebrow text-gold">Curated for you</span>
            <h2 className="mt-3 font-display text-4xl md:text-5xl text-foreground">Featured Properties</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {!featured
              ? Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
              : featured.slice(0, 6).map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
          <div className="mt-12 text-center">
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 rounded-full border border-gold px-6 py-3 text-sm font-medium text-gold transition-colors hover:bg-gold hover:text-white"
            >
              View All Properties <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== PROPERTY CATEGORIES ===== */}
      <section className="py-24 bg-muted">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12">
            <span className="eyebrow text-gold">Browse by type</span>
            <h2 className="mt-3 font-display text-4xl text-foreground">Find your fit</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                <Link
                  href={c.href}
                  className="block rounded-2xl border border-border bg-card p-8 text-center shadow-card transition-shadow hover:shadow-elevated"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
                    <c.icon className="h-6 w-6 text-gold" />
                  </div>
                  <h3 className="mt-4 font-display text-xl text-card-foreground">{c.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.count}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHY CHOOSE US ===== */}
      <section className="py-24 bg-background">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 text-center">
            <span className="eyebrow text-gold">Why Haven</span>
            <h2 className="mt-3 font-display text-4xl text-foreground">A partner, not a portal</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              We bring the rigour of a private client practice to every transaction.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => (
              <motion.div
                key={w.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="text-center"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
                  <w.icon className="h-6 w-6 text-gold" />
                </div>
                <h3 className="mt-4 font-display text-2xl text-card-foreground">{w.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{w.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 grid grid-cols-2 gap-6 border-y border-border py-10 md:grid-cols-4">
            {BAR_STATS.map((s) => (
              <div key={s.label} className="text-center">
                <s.icon className="mx-auto h-6 w-6 text-gold" />
                <div className="mt-2 font-display text-3xl text-foreground">{s.value}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="bg-haven-slate-900 py-24 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="eyebrow text-gold">Ready when you are</span>
          <h2 className="mt-4 font-display text-5xl font-light text-white md:text-6xl">
            Ready to find your Haven?
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-gold-dark"
            >
              Browse Properties <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-haven-slate-900"
            >
              Speak to an Agent
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
