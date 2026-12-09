"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  children?: React.ReactNode;
  breadcrumb?: { label: string; href?: string }[];
  className?: string;
}

/**
 * PageHero — the consistent dark hero used at the top of every inner page.
 * Dark charcoal background with a subtle radial warmth, eyebrow + display
 * title + optional subtitle. Keeps the premium feel and makes the
 * transparent navbar read correctly on every route.
 */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
  breadcrumb,
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden bg-haven-slate-900 text-white",
        "pt-32 pb-16 lg:pt-40 lg:pb-24",
        className
      )}
    >
      {/* Warm radial accent — not a "gradient" in the brand sense, just a
          subtle vignette to give the dark hero depth in both themes. */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(184,151,90,0.12), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-6">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-1.5 text-xs text-white/50">
              {breadcrumb.map((c, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  {c.href ? (
                    <Link
                      href={c.href}
                      className="transition-colors hover:text-gold"
                    >
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-white/70">{c.label}</span>
                  )}
                  {i < breadcrumb.length - 1 && (
                    <ChevronRight className="h-3 w-3 text-white/30" />
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <p className="eyebrow text-gold">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl font-light leading-[1.1] text-white md:text-5xl lg:text-6xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-5 max-w-2xl text-base text-white/70 md:text-lg">
              {subtitle}
            </p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}

export default PageHero;
