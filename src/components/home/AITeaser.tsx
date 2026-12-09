'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/store'

const CHAT_PROPERTIES = [
  {
    id: 'p1',
    title: 'Garden Flat, Notting Hill',
    price: '£1.85M',
    thumb:
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=200&q=80',
  },
  {
    id: 'p2',
    title: 'Terraced House, Islington',
    price: '£1.95M',
    thumb:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=200&q=80',
  },
  {
    id: 'p3',
    title: 'Mansion Block, Marylebone',
    price: '£1.72M',
    thumb:
      'https://images.unsplash.com/photo-1567767292278-a204e4d01e84?w=200&q=80',
  },
]

export default function AITeaser() {
  const setAiOpen = useUIStore((s) => s.setAiOpen)

  return (
    <section className="bg-haven-off-white">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid overflow-hidden rounded-3xl lg:grid-cols-2">
          {/* Left panel */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex min-h-[480px] flex-col justify-center bg-haven-slate-900 p-12 text-white lg:p-16"
          >
            <p className="eyebrow text-gold">Haven AI</p>
            <h3 className="mt-4 font-display text-4xl text-white">
              Describe your ideal home
            </h3>
            <p className="mt-4 max-w-md text-haven-slate-200">
              Tell Haven AI what you&apos;re looking for in plain English.
              We&apos;ll match your description against our curated listings
              across London, New York and Dubai — and explain exactly why each
              property fits.
            </p>
            <div className="mt-8">
              <Button
                onClick={() => setAiOpen(true)}
                className="bg-gold text-white hover:bg-gold-dark"
              >
                <Sparkles className="h-4 w-4" />
                Try Haven AI
              </Button>
            </div>
          </motion.div>

          {/* Right panel — mock chat */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.35, ease: 'easeOut', delay: 0.15 }}
            className="flex min-h-[480px] flex-col justify-center bg-haven-parchment p-12 lg:p-16"
          >
            <div className="flex flex-col gap-4">
              {/* User bubble */}
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-white p-4 text-sm text-haven-slate-800 shadow-card">
                I want a 3-bed flat in London under £2M with a garden, close to
                good transport.
              </div>
              {/* Haven AI bubble */}
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-haven-slate-900 p-4 text-sm text-white shadow-card">
                Here are three London listings that match — each with outdoor
                space and a Tube within a 5-minute walk.
              </div>
              {/* Mini property chips */}
              <div className="mt-2 flex flex-col gap-2">
                {CHAT_PROPERTIES.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-card"
                  >
                    <img
                      src={p.thumb}
                      alt={p.title}
                      className="h-12 w-12 flex-shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-haven-slate-900">
                        {p.title}
                      </div>
                      <div className="text-xs text-gold">{p.price}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 flex-shrink-0 text-haven-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
