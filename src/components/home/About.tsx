"use client";

import { motion } from "framer-motion";
import {
  Shield,
  Globe2,
  Heart,
  TrendingUp,
  Users,
  Building2,
  Award,
} from "lucide-react";

const TIMELINE = [
  {
    year: "2013",
    title: "Haven opens in Mayfair",
    body: "Founded by a small team of former Sotheby's and Knight Frank specialists, Haven opens its first office overlooking Berkeley Square.",
  },
  {
    year: "2016",
    title: "New York launch",
    body: "A second office opens on Madison Avenue, bringing Haven's private-client model to Manhattan's co-op and condo market.",
  },
  {
    year: "2019",
    title: "Dubai debut",
    body: "Haven establishes a DIFC-licensed practice in Dubai, becoming one of the first Western agencies admitted to the Palm Jumeirah signature towers.",
  },
  {
    year: "2022",
    title: "Haven AI launches",
    body: "Our proprietary matching engine goes live, pairing natural-language briefs with our curated listings across all eight cities.",
  },
  {
    year: "2025",
    title: "12,000 clients served",
    body: "Haven passes 12,000 completed transactions with a 98% client satisfaction score and a 4.9 average agent rating.",
  },
];

const VALUES = [
  {
    icon: Shield,
    title: "Discretion first",
    body: "We never list a client, a brief or a viewing publicly. Every conversation is confidential by default.",
  },
  {
    icon: Globe2,
    title: "Genuinely global",
    body: "Eight cities, one standard. Our advisers coordinate across timezones on a single client file.",
  },
  {
    icon: Heart,
    title: "Long relationships",
    body: "We measure success in repeat clients and referrals, not transaction volume. Two thirds of our work comes from existing clients.",
  },
];

const STATS = [
  { icon: Building2, value: "12,000+", label: "Transactions" },
  { icon: Globe2, value: "3", label: "Global cities" },
  { icon: TrendingUp, value: "12 yrs", label: "In market" },
  { icon: Users, value: "40+", label: "Advisers" },
];

const PRESS = ["FORBES", "FINANCIAL TIMES", "BLOOMBERG", "MONOCLE", "ROBB REPORT"];

export function About() {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Hero split */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-24">
          <div>
            <span className="eyebrow text-gold">Our Story</span>
            <h2 className="font-display text-4xl md:text-5xl text-haven-slate-900 mt-3 leading-tight">
              A modern agency built on an old-fashioned idea: <em className="text-gold not-italic font-normal">service</em>.
            </h2>
            <p className="text-haven-slate-600 mt-6 leading-relaxed">
              Haven was founded in 2013 on a simple conviction — that the most
              valuable homes are bought and sold by people who know their
              postcodes intimately, and who treat every client as a relationship
              rather than a transaction. Twelve years on, that conviction has
              taken us from one Mayfair office to three global cities, serving
              more than twelve thousand clients.
            </p>
            <p className="text-haven-slate-600 mt-4 leading-relaxed">
              We are still small by design. Our advisers are named, accountable
              and local. Our listings are physically inspected before they reach
              the market. And our technology — including Haven AI — exists to
              make the human part of the work better, not to replace it.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"
              alt="Haven interior"
              loading="lazy"
              className="rounded-2xl h-72 w-full object-cover"
            />
            <img
              src="https://images.unsplash.com/photo-1582407947304-fd86f28320c6?w=800&q=80"
              alt="Haven exterior"
              loading="lazy"
              className="rounded-2xl h-72 w-full object-cover mt-8"
            />
            <img
              src="https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80"
              alt="Dubai skyline"
              loading="lazy"
              className="rounded-2xl h-72 w-full object-cover -mt-8"
            />
            <img
              src="https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80"
              alt="New York"
              loading="lazy"
              className="rounded-2xl h-72 w-full object-cover"
            />
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-10 border-y border-haven-slate-200 mb-24">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <s.icon className="h-6 w-6 text-gold mx-auto" />
              <div className="font-display text-3xl md:text-4xl text-haven-slate-900 mt-2">
                {s.value}
              </div>
              <div className="text-xs text-haven-slate-500 mt-1 uppercase tracking-wider">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="mb-24">
          <div className="text-center mb-14">
            <span className="eyebrow text-gold">Milestones</span>
            <h3 className="font-display text-3xl md:text-4xl text-haven-slate-900 mt-3">
              Twelve years, eight cities
            </h3>
          </div>
          <div className="relative max-w-3xl mx-auto">
            {/* Vertical line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-haven-slate-200 md:-translate-x-1/2" />
            <div className="space-y-12">
              {TIMELINE.map((t, i) => (
                <motion.div
                  key={t.year}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.4 }}
                  className={`relative pl-12 md:pl-0 md:grid md:grid-cols-2 md:gap-12 md:items-center ${
                    i % 2 === 0 ? "" : "md:[direction:rtl]"
                  }`}
                >
                  <div
                    className={`md:[direction:ltr] ${
                      i % 2 === 0 ? "md:text-right" : ""
                    }`}
                  >
                    <div className="font-display text-3xl text-gold">
                      {t.year}
                    </div>
                    <h4 className="font-display text-xl text-haven-slate-900 mt-1">
                      {t.title}
                    </h4>
                    <p className="text-sm text-haven-slate-600 mt-2">
                      {t.body}
                    </p>
                  </div>
                  {/* Dot */}
                  <div className="absolute left-4 md:left-1/2 top-2 h-3 w-3 rounded-full bg-gold ring-4 ring-white -translate-x-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="mb-24">
          <div className="text-center mb-14">
            <span className="eyebrow text-gold">What we believe</span>
            <h3 className="font-display text-3xl md:text-4xl text-haven-slate-900 mt-3">
              Three principles, non-negotiable
            </h3>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {VALUES.map((v) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.4 }}
                className="text-center p-8 rounded-2xl bg-haven-off-white"
              >
                <div className="h-14 w-14 rounded-full bg-gold/10 flex items-center justify-center mx-auto">
                  <v.icon className="h-6 w-6 text-gold" />
                </div>
                <h4 className="font-display text-xl text-haven-slate-900 mt-4">
                  {v.title}
                </h4>
                <p className="text-sm text-haven-slate-600 mt-2">{v.body}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Press strip */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-xs text-haven-slate-500 uppercase tracking-wider mb-6">
            <Award className="h-4 w-4 text-gold" /> As seen in
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {PRESS.map((p) => (
              <span
                key={p}
                className="font-display italic text-xl md:text-2xl text-haven-slate-400"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
