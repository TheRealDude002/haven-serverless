"use client";

import * as React from "react";
import { Heart, Trash2, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/property/PropertyCard";
import { useUIStore, useShortlistStore } from "@/store";
import type { Property } from "@/types";
import { scrollToId } from "@/lib/utils";
import { apiUrl } from "@/lib/api";
export function ShortlistModal() {
  const shortlistOpen = useUIStore((s) => s.shortlistOpen);
  const setShortlistOpen = useUIStore((s) => s.setShortlistOpen);
  const ids = useShortlistStore((s) => s.ids);
  const clear = useShortlistStore((s) => s.clear);

  const [properties, setProperties] = React.useState<Property[]>([]);
  const [fetched, setFetched] = React.useState(false);

  React.useEffect(() => {
    if (!shortlistOpen) return;
    if (fetched) return;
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
  }, [shortlistOpen, fetched]);

  const shortlisted = ids
    .map((id) => properties.find((p) => p.id === id))
    .filter(Boolean) as Property[];

  const handleClear = () => {
    clear();
    toast.success("Shortlist cleared");
  };

  const handleShare = async () => {
    if (ids.length === 0) return;
    const url = `${window.location.origin}${window.location.pathname}?shortlist=${ids.join(",")}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Shortlist link copied");
    } catch {
      toast.error("Couldn't copy link to clipboard");
    }
  };

  const browseProperties = () => {
    setShortlistOpen(false);
    setTimeout(() => scrollToId("properties"), 200);
  };

  return (
    <Dialog open={shortlistOpen} onOpenChange={setShortlistOpen}>
      <DialogContent
        showCloseButton
        className="max-w-5xl h-[80vh] overflow-hidden p-0 rounded-2xl gap-0 flex flex-col"
      >
        <DialogTitle className="sr-only">Your shortlist</DialogTitle>
        <DialogDescription className="sr-only">
          Manage and share your saved Haven properties.
        </DialogDescription>

        {/* Header */}
        <div className="p-6 border-b border-haven-slate-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl text-haven-slate-900">
              Your Shortlist
            </h2>
            {ids.length > 0 && (
              <span className="bg-gold text-white text-xs font-medium rounded-full px-2 py-0.5 min-w-6 text-center">
                {ids.length}
              </span>
            )}
          </div>
          {ids.length > 0 && (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleShare}
                aria-label="Share shortlist"
                className="text-haven-slate-600 hover:text-haven-slate-900"
              >
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">Share</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                aria-label="Clear all shortlisted properties"
                className="text-haven-slate-600 hover:text-haven-error"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Clear all</span>
              </Button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {shortlisted.length === 0 ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center py-16">
              <Heart className="h-16 w-16 text-haven-slate-300" />
              <h3 className="font-display text-2xl text-haven-slate-700 mt-4">
                Your shortlist is empty
              </h3>
              <p className="text-haven-slate-500 mt-2 max-w-sm">
                Save properties you love by tapping the heart icon.
              </p>
              <Button
                type="button"
                onClick={browseProperties}
                className="mt-6 bg-gold text-white hover:bg-gold-dark"
              >
                Browse properties
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {shortlisted.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ShortlistModal;
