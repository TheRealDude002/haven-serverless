'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fakeDelay, scrollToId } from '@/lib/utils'
import type { BlogPost } from '@/types'
import { apiUrl } from '@/lib/api'

interface BlogTeaserProps {
  onReadPost?: (slug: string) => void
}

export default function BlogTeaser({ onReadPost }: BlogTeaserProps) {
  const [items, setItems] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await fakeDelay()
        // Blog API returns all posts; slice the latest 3 client-side.
        const res = await fetch(apiUrl('/api/blog'))
        const json = await res.json()
        if (!active) return
        const all: BlogPost[] = json?.data ?? []
        setItems(all.slice(0, 3))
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
    <section id="blog" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-gold">Journal</p>
            <h2 className="mt-2 font-display text-4xl text-haven-slate-900">
              Latest from Haven
            </h2>
          </div>
          <Button
            variant="ghost"
            className="self-start text-gold hover:bg-transparent hover:text-gold-dark sm:self-auto"
            onClick={() => scrollToId('blog')}
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <BlogCardSkeleton key={i} />
              ))
            : items.map((post, i) => (
                <motion.button
                  key={post.id}
                  type="button"
                  onClick={() => onReadPost?.(post.slug)}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{
                    duration: 0.35,
                    ease: 'easeOut',
                    delay: i * 0.08,
                  }}
                  whileHover={{ y: -4 }}
                  className="group overflow-hidden rounded-2xl bg-white text-left shadow-card transition-shadow hover:shadow-elevated focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  aria-label={`Read article: ${post.title}`}
                >
                  <img
                    src={post.thumbnail}
                    alt={post.title}
                    className="h-48 w-full object-cover"
                  />
                  <div className="p-5">
                    <p className="eyebrow text-gold">{post.category}</p>
                    <h3 className="mt-2 font-display text-xl leading-snug text-haven-slate-900">
                      {post.title}
                    </h3>
                    <p className="mt-3 line-clamp-2 text-sm text-haven-slate-600">
                      {post.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between text-xs text-haven-slate-500">
                      <span>{post.author}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.readTimeMins} min read
                      </span>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold">
                      Read
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </motion.button>
              ))}
        </div>
      </div>
    </section>
  )
}

function BlogCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-2xl bg-white shadow-card"
      aria-hidden="true"
    >
      <div className="haven-skeleton h-48 w-full" />
      <div className="p-5">
        <div className="haven-skeleton h-3 w-1/4 rounded" />
        <div className="mt-3 haven-skeleton h-5 w-11/12 rounded" />
        <div className="mt-3 space-y-2">
          <div className="haven-skeleton h-3 w-full rounded" />
          <div className="haven-skeleton h-3 w-2/3 rounded" />
        </div>
        <div className="mt-5 haven-skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
  )
}
