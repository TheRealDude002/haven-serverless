'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, animate } from 'framer-motion'
import {
  ArrowRight,
  Bath,
  Bed,
  Maximize2,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { fakeDelay, scrollToId } from '@/lib/utils'
import { useFormat, useUIStore } from '@/store'
import type { Property, ListingType } from '@/types'
import { apiUrl } from '@/lib/api'

interface HeroSearchPayload {
  type: ListingType | 'new-development'
  q: string
  propertyType: string
}

interface HeroProps {
  onSearch?: (q: HeroSearchPayload) => void
}

const TAB_OPTIONS: { id: ListingType | 'new-development'; label: string }[] = [
  { id: 'buy', label: 'Buy' },
  { id: 'rent', label: 'Rent' },
  { id: 'new-development', label: 'New Developments' },
]

const PROPERTY_TYPES = [
  { value: 'any', label: 'Any' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'villa', label: 'Villa' },
  { value: 'penthouse', label: 'Penthouse' },
  { value: 'studio', label: 'Studio' },
  { value: 'townhouse', label: 'Townhouse' },
]

const STATS = [
  { value: 2400, suffix: '+', label: 'Properties' },
  { value: 3, suffix: '', label: 'Cities' },
  { value: 12, suffix: '', label: 'Years' },
]

const VIDEO_SRC =
  'https://cdn.coverr.co/videos/coverr-luxury-house-on-the-coast-1080p.mp4'
const POSTER_SRC =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80'
const HERO_BG =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80'

export default function Hero({ onSearch }: HeroProps) {
  const [activeTab, setActiveTab] = useState<ListingType | 'new-development'>(
    'buy'
  )
  const [query, setQuery] = useState('')
  const [propertyType, setPropertyType] = useState('any')
  const [featured, setFeatured] = useState<Property | null>(null)
  const [loadingFeatured, setLoadingFeatured] = useState(true)

  const format = useFormat()
  const openDetail = useUIStore((s) => s.openDetail)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await fakeDelay()
        const res = await fetch(apiUrl('/api/properties/featured'))
        const json = await res.json()
        if (!active) return
        const first = json?.data?.[0]
        setFeatured(first ?? null)
      } catch {
        if (active) setFeatured(null)
      } finally {
        if (active) setLoadingFeatured(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload: HeroSearchPayload = {
      type: activeTab,
      q: query.trim(),
      propertyType,
    }
    if (onSearch) onSearch(payload)
    else scrollToId('properties')
  }

  return (
    <section
      id="top"
      className="relative flex h-screen min-h-[640px] w-full items-center overflow-hidden"
    >
      {/* Background media — static luxury image with slow zoom (video fallback unreliable in sandbox) */}
      <div className="absolute inset-0 animate-slow-zoom">
        <img
          src={HERO_BG}
          alt="Luxury Haven property"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-haven-slate-900/55" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-32 pb-20">
        <div className="grid h-full items-center gap-12 lg:grid-cols-5">
          {/* Left column */}
          <div className="lg:col-span-3">
            <p className="eyebrow text-gold">LONDON · NEW YORK · DUBAI</p>
            <h1 className="mt-4 font-display text-6xl font-light leading-[1.05] text-white md:text-7xl">
              Find Your
              <br />
              <span className="italic text-gold">Haven</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-haven-slate-200">
              Premium properties across the world&apos;s most sought-after
              cities.
            </p>

            {/* Search bar */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 w-full max-w-xl rounded-2xl bg-white/95 p-2 shadow-hero-card backdrop-blur"
            >
              <div className="mb-2 flex items-center gap-1 px-1">
                {TAB_OPTIONS.map((tab) => {
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={[
                        'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                        isActive
                          ? 'bg-gold text-white'
                          : 'text-haven-slate-600 hover:text-haven-slate-900',
                      ].join(' ')}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="City, neighbourhood, or address"
                  className="h-11 flex-1 border-haven-slate-200 bg-white text-sm"
                  aria-label="Search by city, neighbourhood, or address"
                />
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger
                    className="h-11 w-full border-haven-slate-200 bg-white text-sm sm:w-40"
                    aria-label="Property type"
                  >
                    <SelectValue placeholder="Property type" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_TYPES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="submit"
                  className="h-11 bg-gold px-5 text-sm font-medium text-white hover:bg-gold-dark"
                >
                  <Search className="h-4 w-4" />
                  Search
                </Button>
              </div>
            </form>

            {/* Stats */}
            <div className="mt-12 grid max-w-md grid-cols-3 gap-6">
              {STATS.map((stat) => (
                <StatCounter
                  key={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  label={stat.label}
                />
              ))}
            </div>
          </div>

          {/* Right column — featured property card */}
          <div className="hidden lg:col-span-2 lg:block">
            <FeaturedCard
              property={featured}
              loading={loadingFeatured}
              format={format}
              onOpen={() => featured && openDetail(featured.slug)}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function StatCounter({
  value,
  suffix,
  label,
}: {
  value: number
  suffix: string
  label: string
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.floor(v)),
    })
    return () => controls.stop()
  }, [inView, value])

  const formatted =
    value >= 1000
      ? display.toLocaleString('en-US')
      : String(display)

  return (
    <div ref={ref}>
      <div className="font-display text-4xl text-white">
        {formatted}
        {suffix}
      </div>
      <div className="eyebrow mt-1 text-haven-warm-neutral">{label}</div>
    </div>
  )
}

function FeaturedCard({
  property,
  loading,
  format,
  onOpen,
}: {
  property: Property | null
  loading: boolean
  format: (usd: number) => string
  onOpen: () => void
}) {
  if (loading || !property) {
    return (
      <div className="overflow-hidden rounded-2xl bg-white shadow-hero-card">
        <div className="haven-skeleton h-48 w-full" />
        <div className="space-y-3 p-5">
          <div className="haven-skeleton h-6 w-2/3 rounded" />
          <div className="haven-skeleton h-4 w-1/2 rounded" />
          <div className="haven-skeleton h-4 w-3/4 rounded" />
        </div>
      </div>
    )
  }

  const priceLabel = `${format(property.price)}${
    property.type === 'rent' ? '/mo' : ''
  }`

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ rotate: -2, opacity: 0, y: 16 }}
      animate={{ rotate: 0, opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      className="block w-full overflow-hidden rounded-2xl bg-white text-left shadow-hero-card focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      aria-label={`View property: ${property.title}`}
    >
      <div className="relative">
        <img
          src={property.images[0]}
          alt={property.title}
          className="h-48 w-full object-cover"
        />
        <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white">
          Recently Added
        </span>
      </div>
      <div className="p-5">
        <div className="font-display text-2xl text-haven-slate-900">
          {priceLabel}
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-haven-slate-600">
          <span className="inline-flex items-center gap-1">
            <Bed className="h-3.5 w-3.5 text-gold" />
            {property.beds} beds
          </span>
          <span className="inline-flex items-center gap-1">
            <Bath className="h-3.5 w-3.5 text-gold" />
            {property.baths} baths
          </span>
          <span className="inline-flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-gold" />
            {property.sqft.toLocaleString()} sqft
          </span>
        </div>
        <div className="mt-3 text-sm text-haven-slate-600">
          {property.address}
        </div>
        <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold">
          View Property
          <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </motion.button>
  )
}
