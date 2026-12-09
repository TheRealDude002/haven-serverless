"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, ArrowRight } from "lucide-react";
import { cn, fakeDelay } from "@/lib/utils";
import type { BlogPost } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { toast } from "sonner";
import { apiUrl } from "@/lib/api";
const CATEGORIES = ["All", "Market News", "Buying Guides", "Selling Tips", "Investment Advice", "Interior Inspiration"];

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-NG", { year: "numeric", month: "long", day: "numeric" }).format(new Date(iso));
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [cat, setCat] = useState("All");

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl("/api/blog"));
      const json = await res.json();
      if (alive) setPosts(json.data ?? []);
    })();
    return () => { alive = false; };
  }, []);

  const filtered = (posts ?? []).filter((p) => cat === "All" || p.category === cat);
  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <>
      <PageHero
        eyebrow="Journal"
        title="The Haven Journal"
        subtitle="Market insights, buying guides and interior inspiration from our advisers across Nigeria."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Blog" }]}
      />

      {/* Category filter */}
      <div className="border-b border-border bg-background py-4">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 no-scrollbar">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cn("flex-shrink-0 rounded-full px-4 py-2 text-sm transition-colors", cat === c ? "bg-foreground text-background" : "border border-border bg-card text-foreground hover:border-gold")}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-background py-16">
        <div className="mx-auto max-w-7xl px-6">
          {/* Featured post */}
          {featured && (
            <Link href={`/blog/${featured.slug}`} className="group mb-12 grid overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated lg:grid-cols-2">
              <div className="h-64 overflow-hidden lg:h-full">
                <img src={featured.thumbnail} alt={featured.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-8">
                <span className="eyebrow text-gold">{featured.category}</span>
                <h2 className="mt-3 font-display text-3xl text-card-foreground">{featured.title}</h2>
                <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
                <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{featured.author}</span>
                  <span>·</span><span>{formatDate(featured.publishedAt)}</span>
                  <span>·</span><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {featured.readTimeMins} min</span>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold transition-all group-hover:gap-2">
                  Read article <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          )}

          {/* Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {!posts
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card"><div className="haven-skeleton h-48 w-full" /><div className="space-y-3 p-5"><div className="haven-skeleton h-4 w-1/3 rounded" /><div className="haven-skeleton h-5 w-3/4 rounded" /><div className="haven-skeleton h-4 w-full rounded" /></div></div>)
              : rest.map((p, i) => (
                  <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.3, delay: i * 0.05 }}>
                    <Link href={`/blog/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated">
                      <div className="h-48 overflow-hidden"><img src={p.thumbnail} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                      <div className="p-5">
                        <span className="eyebrow text-gold">{p.category}</span>
                        <h3 className="mt-2 font-display text-xl leading-snug text-card-foreground">{p.title}</h3>
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                          <span>{p.author}</span>
                          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {p.readTimeMins} min</span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-haven-slate-900 py-16 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="eyebrow text-gold">Newsletter</span>
          <h2 className="mt-3 font-display text-3xl text-white">Never miss a story</h2>
          <p className="mt-3 text-haven-warm-neutral">Get the latest market insights and new listings delivered to your inbox weekly.</p>
          <form onSubmit={(e) => { e.preventDefault(); toast.success("Subscribed!"); (e.target as HTMLFormElement).reset(); }} className="mx-auto mt-6 flex max-w-md gap-2">
            <input type="email" required placeholder="Email address" className="flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none" />
            <button type="submit" className="rounded-full bg-gold px-6 py-3 text-sm font-medium text-white hover:bg-gold-dark">Subscribe</button>
          </form>
        </div>
      </section>
    </>
  );
}
