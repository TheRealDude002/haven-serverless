'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Quote, Star } from 'lucide-react'
import { fakeDelay } from '@/lib/utils'
import type { Testimonial } from '@/types'

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await fakeDelay()
        const res = await fetch('/api/testimonials')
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
    <section className="bg-haven-parchment py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-gold">Client Voices</p>
          <h2 className="mt-3 font-display text-4xl text-haven-slate-900">
            Trusted by buyers, sellers and tenants
          </h2>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <TestimonialSkeleton key={i} />
              ))
            : items.map((t, i) => (
                <motion.article
                  key={t.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{
                    duration: 0.35,
                    ease: 'easeOut',
                    delay: i * 0.1,
                  }}
                  className="relative flex flex-col rounded-2xl bg-white p-8 shadow-card"
                >
                  <Quote
                    className="absolute left-6 top-6 h-10 w-10 text-gold/30"
                    aria-hidden="true"
                  />
                  <p className="mt-10 flex-1 text-haven-slate-700 leading-relaxed">
                    {t.quote}
                  </p>
                  <div className="mt-6">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className="h-4 w-4 fill-gold text-gold"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <div className="mt-3">
                      <div className="font-display text-xl text-haven-slate-900">
                        {t.name}
                      </div>
                      <div className="text-sm text-haven-slate-500">
                        {t.role}
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
        </div>
      </div>
    </section>
  )
}

function TestimonialSkeleton() {
  return (
    <div
      className="rounded-2xl bg-white p-8 shadow-card"
      aria-hidden="true"
    >
      <div className="haven-skeleton h-10 w-10 rounded-full" />
      <div className="mt-8 space-y-3">
        <div className="haven-skeleton h-4 w-full rounded" />
        <div className="haven-skeleton h-4 w-11/12 rounded" />
        <div className="haven-skeleton h-4 w-9/12 rounded" />
      </div>
      <div className="mt-6 haven-skeleton h-4 w-1/3 rounded" />
      <div className="mt-2 haven-skeleton h-3 w-1/4 rounded" />
    </div>
  )
}
