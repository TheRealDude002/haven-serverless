'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CITY_LABELS, fakeDelay, scrollToId } from '@/lib/utils'
import type { Neighbourhood } from '@/types'
import { apiUrl } from '@/lib/api'

export default function Neighbourhoods() {
  const [items, setItems] = useState<Neighbourhood[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await fakeDelay()
        const res = await fetch(apiUrl('/api/neighbourhoods'))
        const json = await res.json()
        if (!active) return
        setItems(json?.data ?? [])
      } catch {
        if (active) setItems([])
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <section id="neighbourhoods" className="bg-haven-off-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow text-gold">Featured Neighbourhoods</p>
        <h2 className="mt-2 font-display text-4xl text-haven-slate-900">
          Live where it matters
        </h2>

        <div className="no-scrollbar mt-10 flex snap-x gap-6 overflow-x-auto pb-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <NeighbourhoodSkeleton key={i} />
              ))
            : items.map((n, i) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{
                    duration: 0.3,
                    ease: 'easeOut',
                    delay: (i % 4) * 0.05,
                  }}
                  className="w-80 flex-shrink-0 snap-start"
                >
                  <NeighbourhoodCard item={n} />
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  )
}

function NeighbourhoodCard({ item }: { item: Neighbourhood }) {
  return (
    <button
      type="button"
      onClick={() => scrollToId('properties')}
      className="block w-full overflow-hidden rounded-2xl bg-white text-left shadow-card transition-shadow hover:shadow-elevated focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      aria-label={`Explore ${item.name}`}
    >
      <img
        src={item.image}
        alt={item.name}
        className="h-56 w-full object-cover"
      />
      <div className="p-5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-2xl text-haven-slate-900">
            {item.name}
          </h3>
          <span className="eyebrow text-gold">
            {CITY_LABELS[item.city] ?? item.city}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3 text-xs text-haven-slate-600">
          <span>Avg ${item.avgPricePerSqft.toLocaleString()}/sqft</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-haven-parchment px-2 py-1">
            Walk score {item.walkScore}
          </span>
        </div>
        <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold">
          Explore
          <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </button>
  )
}

function NeighbourhoodSkeleton() {
  return (
    <div
      className="w-80 flex-shrink-0 overflow-hidden rounded-2xl bg-white shadow-card"
      aria-hidden="true"
    >
      <div className="haven-skeleton h-56 w-full" />
      <div className="p-5">
        <div className="haven-skeleton h-6 w-2/3 rounded" />
        <div className="mt-4 haven-skeleton h-4 w-1/2 rounded" />
        <div className="mt-3 haven-skeleton h-4 w-1/3 rounded" />
      </div>
    </div>
  )
}
