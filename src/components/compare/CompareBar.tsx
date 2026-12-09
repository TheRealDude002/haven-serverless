"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitCompare, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCompareStore, useUIStore } from "@/store";
import type { Property } from "@/types";
import { apiUrl } from "@/lib/api";
export function CompareBar() {
  const ids = useCompareStore((s) => s.ids);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);
  const setCompareOpen = useUIStore((s) => s.setCompareOpen);

  const [properties, setProperties] = React.useState<Property[]>([]);
  const [fetched, setFetched] = React.useState(false);

  // Fetch all properties once when bar first becomes visible, then cache.
  React.useEffect(() => {
    if (fetched) return;
    if (ids.length === 0) return;
    let cancelled = false;
    fetch(apiUrl("/api/properties?limit=60"))
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && Array.isArray(d.data)) {
          setProperties(d.data);
          setFetched(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ids.length, fetched]);

  const compared = ids
    .map((id) => properties.find((p) => p.id === id))
    .filter(Boolean) as Property[];

  return (
    <AnimatePresence>
      {ids.length > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-3xl"
        >
          <div className="bg-haven-slate-900 text-white rounded-2xl shadow-elevated px-4 py-3 flex items-center gap-4">
            {/* Label */}
            <div className="flex-shrink-0">
              <p className="eyebrow text-gold leading-none">Compare</p>
              <p className="text-sm text-white mt-1">({ids.length}/3)</p>
            </div>

            {/* Thumbnails (hidden on mobile) */}
            <div className="hidden md:flex items-center gap-3 flex-1 min-w-0">
              {compared.map((p) => (
                <div
                  key={p.id}
                  className="relative group flex-shrink-0"
                  title={p.title}
                >
                  <div className="h-12 w-12 rounded-lg overflow-hidden bg-haven-slate-800">
                    {p.images?.[0] && (
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(p.id)}
                    aria-label={`Remove ${p.title} from compare`}
                    className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-white text-haven-slate-900 flex items-center justify-center shadow-card hover:bg-haven-parchment transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 3 - compared.length) }).map(
                (_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="h-12 w-12 rounded-lg border border-dashed border-white/20 flex items-center justify-center text-white/30 text-sm"
                  >
                    +
                  </div>
                )
              )}
            </div>

            {/* Price hint on mobile (since thumbs hidden) */}
            <div className="flex md:hidden flex-1 min-w-0 text-sm text-haven-slate-300 truncate">
              {compared[0] && (
                <span className="truncate">
                  {compared[0].title}
                  {compared.length > 1 && ` +${compared.length - 1} more`}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 ml-auto flex-shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  clear();
                }}
                aria-label="Clear compare list"
                className="text-haven-slate-300 hover:text-white hover:bg-white/10"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Clear</span>
              </Button>
              <Button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="bg-gold text-white hover:bg-gold-dark"
              >
                <GitCompare className="h-4 w-4" />
                <span>Compare Now</span>
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CompareBar;
