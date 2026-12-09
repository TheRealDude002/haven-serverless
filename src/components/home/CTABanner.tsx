'use client'

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { scrollToId } from '@/lib/utils'
import { useUIStore } from '@/store'

export default function CTABanner() {
  const setContactOpen = useUIStore((s) => s.setContactOpen)

  return (
    <section className="bg-haven-slate-900 py-24 text-white">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="mx-auto max-w-3xl px-6 text-center"
      >
        <p className="eyebrow text-gold">Ready when you are</p>
        <h2 className="mt-4 font-display text-5xl text-white md:text-6xl">
          Ready to find your Haven?
        </h2>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            onClick={() => scrollToId('properties')}
            className="bg-gold text-white hover:bg-gold-dark"
          >
            Browse Properties
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => setContactOpen(true)}
            className="border-white/40 bg-transparent text-white hover:bg-white hover:text-haven-slate-900"
          >
            Speak to an Agent
          </Button>
        </div>
      </motion.div>
    </section>
  )
}
