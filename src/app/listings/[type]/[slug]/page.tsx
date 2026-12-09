"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bed, Bath, Maximize2, Building2, MapPin, Check, ArrowRight,
  Heart, GitCompare, Share2, Phone, Mail, Calendar, ArrowLeft, X,
} from "lucide-react";
import { toast } from "sonner";
import { cn, fakeDelay, CITY_LABELS, PROPERTY_TYPE_LABELS, LISTING_TYPE_LABELS, formatListedLabel } from "@/lib/utils";
import { apiUrl } from "@/lib/api";
import { useFormat, useShortlistStore, useCompareStore, useUIStore } from "@/store";
import type { Property, Agent } from "@/types";
import { PropertyCard } from "@/components/property/PropertyCard";

export default function ListingDetailPage({ params }: { params: Promise<{ type: string; slug: string }> }) {
  const { type, slug } = use(params);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);

  const format = useFormat();
  const shortlisted = useShortlistStore((s) => (property ? s.has(property.id) : false));
  const toggleShortlist = useShortlistStore((s) => s.toggle);
  const compared = useCompareStore((s) => (property ? s.has(property.id) : false));
  const toggleCompare = useCompareStore((s) => s.toggle);
  const openEnquiry = useUIStore((s) => s.openEnquiry);

  useEffect(() => {
    let alive = true;
    window.scrollTo(0, 0);
    (async () => {
      setLoading(true);
      await fakeDelay(300, 600);
      try {
        const res = await fetch(apiUrl(`/api/properties/${slug}`));
        if (!res.ok) throw new Error("not found");
        const json = await res.json();
        if (!alive) return;
        setProperty(json.data);
        const simRes = await fetch(apiUrl(`/api/properties/similar/${slug}`));
        const simJson = await simRes.json();
        if (alive) setSimilar(simJson.data ?? []);
        if (json.data?.agentId) {
          try {
            const agentRes = await fetch(apiUrl("/api/agents"));
            const agentJson = await agentRes.json();
            const found = (agentJson.data ?? []).find((a: Agent) => a.id === json.data.agentId || a.slug === json.data.agentId);
            if (alive && found) setAgent(found);
          } catch {}
        }
      } catch { if (alive) setProperty(null); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [slug]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: property?.title || "Haven listing", url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); toast.success("Link copied to clipboard"); }
    } catch {}
  };
  const handleShortlist = () => { if (!property) return; const added = toggleShortlist(property.id); toast.success(added ? "Added to shortlist" : "Removed from shortlist"); };
  const handleCompare = () => { if (!property) return; const res = toggleCompare(property.id); if (!res.ok) toast.error(res.reason ?? "Compare list full"); else toast.success(compared ? "Removed from compare" : "Added to compare"); };

  useEffect(() => { if (property) document.title = `${property.title} | Haven`; }, [property]);

  if (loading) return (
    <div className="bg-background py-8">
      <div className="mx-auto max-w-7xl px-6">
        <div className="haven-skeleton h-4 w-64 rounded" />
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="haven-skeleton h-[400px] rounded-2xl lg:h-[520px]" />
          <div className="space-y-3"><div className="haven-skeleton h-20 rounded-xl" /><div className="haven-skeleton h-20 rounded-xl" /><div className="haven-skeleton h-20 rounded-xl" /></div>
        </div>
      </div>
    </div>
  );

  if (!property) return (
    <div className="bg-background py-32 text-center">
      <h1 className="font-display text-3xl text-foreground">Listing not found</h1>
      <p className="mt-2 text-muted-foreground">This property may have been removed.</p>
      <Link href="/properties" className="mt-6 inline-flex items-center gap-2 text-gold hover:gap-3 transition-all"><ArrowLeft className="h-4 w-4" /> Back to properties</Link>
    </div>
  );

  const images = property.images?.length ? property.images : ["/logo.svg"];
  const paragraphs = (property.description || "").split("\n\n").filter(Boolean);

  return (
    <article className="bg-background">
      <div className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-gold">Home</Link><span>/</span>
            <Link href="/listings" className="hover:text-gold">Listings</Link><span>/</span>
            <Link href={`/${type === "developments" ? "developments" : "properties"}`} className="hover:text-gold">{type === "developments" ? "Developments" : "Properties"}</Link><span>/</span>
            <span className="text-foreground">{property.neighbourhoodName}</span>
          </nav>
        </div>
      </div>

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="relative cursor-pointer overflow-hidden rounded-2xl bg-muted" onClick={() => setShowLightbox(true)}>
              <img src={images[activeImage]} alt={property.title} className="h-[400px] w-full object-cover lg:h-[520px]" />
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground shadow backdrop-blur">{LISTING_TYPE_LABELS[property.type] ?? "Property"}</span>
                {property.status !== "active" && <span className="rounded-full bg-haven-slate-900/90 px-3 py-1.5 text-xs font-medium text-white shadow capitalize">{property.status.replace("-", " ")}</span>}
              </div>
              <div className="absolute right-4 top-4 flex gap-2">
                <button onClick={(e) => { e.stopPropagation(); handleShortlist(); }} aria-label="Save to shortlist" className="flex h-9 w-9 items-center justify-center rounded-full bg-background/90 shadow backdrop-blur transition-colors hover:bg-background"><Heart className={cn("h-4 w-4", shortlisted && "fill-gold text-gold")} /></button>
                <button onClick={(e) => { e.stopPropagation(); handleCompare(); }} aria-label="Add to compare" className="flex h-9 w-9 items-center justify-center rounded-full bg-background/90 shadow backdrop-blur transition-colors hover:bg-background"><GitCompare className={cn("h-4 w-4", compared && "fill-gold text-gold")} /></button>
                <button onClick={(e) => { e.stopPropagation(); handleShare(); }} aria-label="Share listing" className="flex h-9 w-9 items-center justify-center rounded-full bg-background/90 shadow backdrop-blur transition-colors hover:bg-background"><Share2 className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto lg:flex-col lg:overflow-y-auto no-scrollbar">
              {images.slice(0, 6).map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={cn("flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all", i === activeImage ? "border-gold" : "border-transparent opacity-70 hover:opacity-100")}>
                  <img src={img} alt={`View ${i + 1}`} className="h-20 w-28 object-cover lg:h-24 lg:w-full" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            <div>
              <h1 className="font-display text-3xl text-foreground md:text-4xl">{property.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-muted-foreground"><MapPin className="h-4 w-4 text-gold" /> {property.address}, {property.neighbourhoodName}, {CITY_LABELS[property.city] ?? property.city}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {property.newBuild && <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground"><Check className="h-3 w-3 text-gold" /> New Build</span>}
                {property.furnished && <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground"><Check className="h-3 w-3 text-gold" /> Furnished</span>}
                {property.parking && <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground"><Check className="h-3 w-3 text-gold" /> Parking</span>}
                {property.garden && <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground"><Check className="h-3 w-3 text-gold" /> Garden</span>}
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-muted p-6 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { icon: Bed, label: "Bedrooms", value: property.beds },
                  { icon: Bath, label: "Bathrooms", value: property.baths },
                  { icon: Maximize2, label: "Sqft", value: property.sqft.toLocaleString() },
                  { icon: Building2, label: "Type", value: PROPERTY_TYPE_LABELS[property.propertyType] ?? property.propertyType },
                ].map((s) => (
                  <div key={s.label} className="text-center"><s.icon className="mx-auto h-5 w-5 text-gold" /><div className="mt-1.5 font-display text-xl text-foreground">{s.value}</div><div className="text-xs text-muted-foreground">{s.label}</div></div>
                ))}
              </div>
              <div className="mt-8">
                <h2 className="font-display text-2xl text-foreground">Description</h2>
                <div className="mt-4 space-y-4">{paragraphs.map((p, i) => <p key={i} className="leading-relaxed text-muted-foreground">{p}</p>)}</div>
              </div>
              {property.features?.length > 0 && (
                <div className="mt-8">
                  <h2 className="font-display text-2xl text-foreground">Key Features</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">{property.features.map((f) => <div key={f} className="flex items-center gap-2.5 text-sm text-foreground"><Check className="h-4 w-4 flex-shrink-0 text-gold" /> {f}</div>)}</div>
                </div>
              )}
              <div className="mt-8">
                <h2 className="font-display text-2xl text-foreground">Location</h2>
                <div className="mt-4 overflow-hidden rounded-2xl border border-border">
                  <iframe title="Property location" src={`https://www.google.com/maps?q=${encodeURIComponent(property.address + ", " + CITY_LABELS[property.city])}&output=embed`} className="h-72 w-full border-0" loading="lazy" />
                </div>
              </div>
              <p className="mt-8 text-xs text-muted-foreground">Listed {formatListedLabel(property.listedAt)}</p>
            </div>
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{LISTING_TYPE_LABELS[property.type] ?? "Property"}</div>
                <div className="mt-1 font-display text-4xl font-medium text-foreground">{format(property.price)}{property.type === "rent" && <span className="text-lg text-muted-foreground">/mo</span>}</div>
                <div className="mt-6 space-y-3">
                  <button onClick={() => openEnquiry(property.slug)} className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-sm font-medium text-white transition-colors hover:bg-gold-dark"><Calendar className="h-4 w-4" /> Book Viewing</button>
                  <button onClick={handleShortlist} className={cn("flex w-full items-center justify-center gap-2 rounded-full border py-3.5 text-sm font-medium transition-colors", shortlisted ? "border-gold bg-gold/10 text-gold" : "border-border text-foreground hover:border-gold")}><Heart className={cn("h-4 w-4", shortlisted && "fill-gold")} /> {shortlisted ? "Saved to Shortlist" : "Save to Shortlist"}</button>
                  <button onClick={handleShare} className="flex w-full items-center justify-center gap-2 rounded-full border border-border py-3 text-sm text-foreground transition-colors hover:border-gold"><Share2 className="h-4 w-4" /> Share</button>
                </div>
                {agent && (
                  <div className="mt-6 border-t border-border pt-6">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Your Adviser</div>
                    <div className="mt-3 flex items-center gap-3"><img src={agent.photo} alt={agent.name} className="h-12 w-12 rounded-full object-cover" /><div className="min-w-0"><div className="truncate font-medium text-foreground">{agent.name}</div><div className="truncate text-xs text-muted-foreground">{agent.title}</div></div></div>
                    <div className="mt-3 space-y-1.5 text-sm"><a href={`tel:${agent.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-muted-foreground hover:text-gold"><Phone className="h-3.5 w-3.5 text-gold" /> {agent.phone}</a><a href={`mailto:${agent.email}`} className="flex items-center gap-2 text-muted-foreground hover:text-gold"><Mail className="h-3.5 w-3.5 text-gold" /> {agent.email}</a></div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="border-t border-border bg-muted py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8 flex items-end justify-between">
              <div><span className="eyebrow text-gold">More like this</span><h2 className="mt-2 font-display text-3xl text-foreground">Similar Properties</h2></div>
              <Link href="/properties" className="hidden items-center gap-1 text-sm text-gold hover:gap-2 transition-all sm:inline-flex">View all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{similar.slice(0, 3).map((p) => <PropertyCard key={p.id} property={p} />)}</div>
          </div>
        </section>
      )}

      {showLightbox && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-haven-slate-900/90 p-4 backdrop-blur" onClick={() => setShowLightbox(false)}>
          <button aria-label="Close" className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"><X className="h-5 w-5" /></button>
          <img src={images[activeImage]} alt={property.title} className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </article>
  );
}
