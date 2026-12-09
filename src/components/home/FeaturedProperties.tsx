'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { PropertyCardSkeleton } from '@/components/property/PropertyCardSkeleton'
import { PropertyCard } from '@/components/property/PropertyCard'
import { Button } from '@/components/ui/button'
import { fakeDelay, scrollToId } from '@/lib/utils'
import type { Property } from '@/types'
import { apiUrl } from '@/lib/api'

type FilterId =
  | 'all'
  | 'buy'
  | 'rent'
  | 'new-development'
  | 'london'
  | 'new-york'
  | 'dubai'

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'buy', label: 'Buy' },
  { id: 'rent', label: 'Rent' },
  { id: 'new-development', label: 'New Developments' },
  { id: 'london', label: 'London' },
  { id: 'new-york', label: 'New York' },
  { id: 'dubai', label: 'Dubai' },
]

interface FeaturedPropertiesProps {
  onShowAll?: () => void
}

export default function FeaturedProperties({
  onShowAll,
}: FeaturedPropertiesProps) {
  const [active, setActive] = useState<FilterId>('all')
  const [items, setItems] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)

  const fetchList = useCallback(async (filterId: FilterId) => {
    setLoading(true)
    try {
      await fakeDelay()
      const params = new URLSearchParams()
      if (filterId === 'buy' || filterId === 'rent' || filterId === 'new-development') {
        params.set('type', filterId)
      } else if (filterId === 'london' || filterId === 'new-york' || filterId === 'dubai') {
        params.set('city', filterId)
      }
      params.set('limit', '6')
      const res = await fetch(apiUrl(`/api/properties?${params.toString()}`))
      const json = await res.json()
      setItems(json?.data ?? [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchList(active)
  }, [active, fetchList])

  return (
    <section
      id="properties"
      className="bg-haven-off-white py-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Header row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-gold">Curated for you</p>
            <h2 className="mt-2 font-display text-4xl text-haven-slate-900 md:text-5xl">
              Featured Properties
            </h2>
          </div>
          <Button
            variant="ghost"
            className="self-start text-gold hover:bg-transparent hover:text-gold-dark sm:self-auto"
            onClick={() => (onShowAll ? onShowAll() : scrollToId('neighbourhoods'))}
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Filter pills */}
        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => {
            const isActive = active === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActive(f.id)}
                className={[
                  'whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors',
                  isActive
                    ? 'bg-haven-slate-900 text-white'
                    : 'border border-haven-slate-200 bg-white text-haven-slate-700 hover:border-gold',
                ].join(' ')}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        {/* Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))
            : items.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.3, ease: 'easeOut', delay: (i % 3) * 0.05 }}
                >
                  <PropertyCard property={p} />
                </motion.div>
              ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 flex justify-center">
          <Button
            variant="outline"
            className="border-gold text-gold hover:bg-gold hover:text-white"
            onClick={() => scrollToId('properties')}
          >
            View All Properties
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
