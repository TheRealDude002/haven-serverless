"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, ArrowRight, Share2, Twitter, Linkedin, Facebook } from "lucide-react";
import { fakeDelay } from "@/lib/utils";
import { useUIStore } from "@/store";
import type { BlogPost } from "@/types";
import { PageHero } from "@/components/layout/PageHero";
import { toast } from "sonner";
import { apiUrl } from "@/lib/api";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-NG", { year: "numeric", month: "long", day: "numeric" }).format(new Date(iso));
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const setContactOpen = useUIStore((s) => s.setContactOpen);

  useEffect(() => {
    let alive = true;
    (async () => {
      await fakeDelay();
      const res = await fetch(apiUrl(`/api/blog/${slug}`));
      const json = await res.json();
      if (!alive) return;
      setPost(json.data ?? null);
      setRelated(json.related ?? []);
    })();
    return () => { alive = false; };
  }, [slug]);

  if (!post) {
    return (
      <div className="bg-background py-20">
        <div className="mx-auto max-w-3xl px-6">
          <div className="haven-skeleton h-12 w-3/4 rounded" />
          <div className="haven-skeleton mt-4 h-4 w-1/2 rounded" />
          <div className="haven-skeleton mt-8 h-4 w-full rounded" />
          <div className="haven-skeleton mt-2 h-4 w-full rounded" />
          <div className="haven-skeleton mt-2 h-4 w-2/3 rounded" />
        </div>
      </div>
    );
  }

  const paragraphs = post.body.split("\n\n");

  return (
    <>
      <PageHero
        eyebrow={post.category}
        title={post.title}
        subtitle={post.excerpt}
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.category }, { label: post.title }]}
      />

      {/* Meta bar */}
      <div className="border-b border-border bg-background py-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-6 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{post.author}</span>
          <span>·</span><span>{post.authorRole}</span>
          <span>·</span><span>{formatDate(post.publishedAt)}</span>
          <span>·</span><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {post.readTimeMins} min read</span>
        </div>
      </div>

      {/* Hero image */}
      <div className="bg-background pb-12">
        <div className="mx-auto max-w-4xl px-6">
          <img src={post.thumbnail} alt={post.title} className="aspect-[16/9] w-full rounded-2xl object-cover shadow-card" />
        </div>
      </div>

      {/* Body */}
      <section className="bg-background pb-16">
        <div className="mx-auto max-w-3xl px-6">
          <div className="prose-lg">
            {paragraphs.map((para, i) => (
              <p key={i} className={`mb-6 text-lg leading-relaxed text-foreground/90 ${i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:leading-none first-letter:text-gold" : ""}`}>
                {para}
              </p>
            ))}
          </div>

          {/* Tags */}
          <div className="mt-8 flex flex-wrap gap-2">
            {post.tags.map((t) => <span key={t} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{t}</span>)}
          </div>

          {/* Share */}
          <div className="mt-8 flex items-center gap-3 border-t border-border pt-6">
            <span className="text-sm text-muted-foreground">Share:</span>
            <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Link copied"); }} aria-label="Copy link" className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-gold hover:text-gold"><Share2 className="h-4 w-4" /></button>
            {[Twitter, Linkedin, Facebook].map((Icon, i) => (
              <a key={i} href="#" onClick={(e) => e.preventDefault()} aria-label="Share on social" className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-gold hover:text-gold"><Icon className="h-4 w-4" /></a>
            ))}
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-muted py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8">
              <span className="eyebrow text-gold">Keep reading</span>
              <h2 className="mt-2 font-display text-3xl text-foreground">Related articles</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.3, delay: i * 0.05 }}>
                  <Link href={`/blog/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated">
                    <div className="h-40 overflow-hidden"><img src={p.thumbnail} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                    <div className="p-5">
                      <span className="eyebrow text-gold">{p.category}</span>
                      <h3 className="mt-2 font-display text-lg leading-snug text-card-foreground">{p.title}</h3>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm text-gold transition-all group-hover:gap-2">Read <ArrowRight className="h-3 w-3" /></span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-2xl text-foreground">Looking to buy or sell?</h2>
          <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/properties" className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-white hover:bg-gold-dark">Browse Properties <ArrowRight className="h-4 w-4" /></Link>
            <button onClick={() => setContactOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground hover:border-gold">Speak to an Adviser</button>
          </div>
        </div>
      </section>
    </>
  );
}
