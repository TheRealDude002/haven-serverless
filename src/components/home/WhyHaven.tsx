'use client'

import { motion } from 'framer-motion'
import { Award, Clock, Globe, Shield, type LucideIcon } from 'lucide-react'

interface Pillar {
  icon: LucideIcon
  title: string
  description: string
}

const PILLARS: Pillar[] = [
  {
    icon: Shield,
    title: 'Verified Listings',
    description:
      'Every property is physically inspected before it reaches Haven.',
  },
  {
    icon: Globe,
    title: '3 Global Cities',
    description:
      'London, New York and Dubai, served by on-the-ground specialists.',
  },
  {
    icon: Clock,
    title: '24/7 Support',
    description:
      'A named adviser reachable whenever you need them, wherever you are.',
  },
  {
    icon: Award,
    title: 'Top-Rated Agency',
    description: 'Trusted by 12,000+ buyers, sellers and tenants since 2013.',
  },
]

export default function WhyHaven() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow text-gold">Why Haven</p>
          <h2 className="mt-3 font-display text-4xl text-haven-slate-900">
            A partner, not a portal
          </h2>
          <p className="mt-4 text-haven-slate-600">
            We bring the rigour of a private client practice to every
            transaction.
          </p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => {
            const Icon = p.icon
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{
                  duration: 0.3,
                  ease: 'easeOut',
                  delay: i * 0.08,
                }}
                className="flex flex-col items-start"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
                  <Icon className="h-6 w-6 text-gold" />
                </div>
                <h3 className="mt-5 font-display text-2xl text-haven-slate-900">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-haven-slate-600">
                  {p.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
