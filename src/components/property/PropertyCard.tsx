"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Heart,
  GitCompare,
  Share2,
  Bed,
  Bath,
  Maximize2,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import type { Property } from "@/types";
import {
  cn,
  LISTING_TYPE_LABELS,
  NEIGHBOURHOOD_LABELS,
  CITY_LABELS,
  formatListedLabel,
  daysSince,
} from "@/lib/utils";
import {
  useFormat,
  useShortlistStore,
  useCompareStore,
  useUIStore,
} from "@/store";

export interface PropertyCardProps {
  property: Property;
  compact?: boolean;
}

function ActionButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onClick(e);
      }}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full bg-background/85 shadow backdrop-blur transition-colors hover:bg-background",
        active ? "text-gold" : "text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function PropertyCardInner({ property, compact }: PropertyCardProps) {
  const format = useFormat();

  const shortlisted = useShortlistStore((s) => s.has(property.id));
  const toggleShortlist = useShortlistStore((s) => s.toggle);
  const compared = useCompareStore((s) => s.has(property.id));
  const toggleCompare = useCompareStore((s) => s.toggle);

  // Close any open overlay modals when a card is clicked so navigation
  // doesn't leave a modal hanging open over the new page. The Dialog's
  // built-in `data-[state=closed]:animate-out fade-out-0 zoom-out-95`
  // classes handle the close animation automatically.
  const setAiOpen = useUIStore((s) => s.setAiOpen);
  const setShortlistOpen = useUIStore((s) => s.setShortlistOpen);
  const setCompareOpen = useUIStore((s) => s.setCompareOpen);
  const setContactOpen = useUIStore((s) => s.setContactOpen);
  const openEnquiry = useUIStore((s) => s.openEnquiry);

  const closeOverlaysOnClick = () => {
    setAiOpen(false);
    setShortlistOpen(false);
    setCompareOpen(false);
    setContactOpen(false);
    openEnquiry(null);
  };

  const detailHref = property.type === "new-development"
    ? `/listings/developments/${property.slug}`
    : `/listings/properties/${property.slug}`;

  const images = React.useMemo(
    () => (property.images?.length ? property.images.slice(0, 3) : []),
    [property.images]
  );
  const [idx, setIdx] = React.useState(0);

  const carouselImages = images.length ? images : ["/logo.svg"];

  const handleShortlist = () => {
    const added = toggleShortlist(property.id);
    if (added) {
      toast.success("Added to shortlist", {
        icon: <Heart className="h-4 w-4 fill-gold text-gold" />,
      });
    } else {
      toast.success("Removed from shortlist");
    }
  };

  const handleCompare = () => {
    const res = toggleCompare(property.id);
    if (!res.ok) {
      toast.error(res.reason ?? "Compare list is full");
    } else {
      toast.success(compared ? "Removed from compare" : "Added to compare", {
        icon: <GitCompare className="h-4 w-4 text-gold" />,
      });
    }
  };

  const handleShare = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/?property=${property.slug}`
        : property.slug;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: property.title, url });
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      } else {
        toast.success("Link copied");
      }
    } catch {
      // user cancelled share — silent
    }
  };

  const isNew = daysSince(property.listedAt) < 7;
  const listedLabel = formatListedLabel(property.listedAt);
  const listingLabel = LISTING_TYPE_LABELS[property.type] ?? "Property";
  const neighbourhoodLabel =
    NEIGHBOURHOOD_LABELS[property.neighbourhood] ?? property.neighbourhoodName;
  const cityLabel = CITY_LABELS[property.city] ?? property.city;

  const previewFeatures = property.features?.slice(0, 2) ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated"
    >
      <Link
        href={detailHref}
        onClick={closeOverlaysOnClick}
        aria-label={`View property: ${property.title}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
      >
      {/* Image area */}
      <div className="relative overflow-hidden">
        <img
          src={carouselImages[idx % carouselImages.length]}
          alt={property.title}
          loading="lazy"
          className={cn(
            "w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
            compact ? "h-40" : "h-56"
          )}
        />

        {/* Top-left badge: listing type */}
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground shadow backdrop-blur">
          {listingLabel}
        </span>

        {/* Top-right: action buttons */}
        <div className="absolute right-3 top-3 flex gap-1">
          <ActionButton
            label={shortlisted ? "Remove from shortlist" : "Save to shortlist"}
            active={shortlisted}
            onClick={handleShortlist}
          >
            <Heart
              className={cn("h-4 w-4", shortlisted && "fill-gold text-gold")}
            />
          </ActionButton>
          <ActionButton
            label={compared ? "Remove from compare" : "Add to compare"}
            active={compared}
            onClick={handleCompare}
          >
            <GitCompare
              className={cn("h-4 w-4", compared && "fill-gold text-gold")}
            />
          </ActionButton>
          <ActionButton label="Share property" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
          </ActionButton>
        </div>

        {/* Listed label pill — bottom-left */}
        <span
          className={cn(
            "absolute bottom-3 left-3 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium shadow",
            isNew
              ? "bg-gold text-white"
              : "bg-background/90 text-muted-foreground backdrop-blur"
          )}
        >
          {listedLabel}
        </span>

        {/* Dot indicators */}
        {carouselImages.length > 1 && (
          <div className="absolute bottom-3 right-3 flex gap-1">
            {carouselImages.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`View image ${i + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setIdx(i);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === idx ? "w-5 bg-gold" : "w-1.5 bg-white/70 hover:bg-white"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Body */}
      <div className={cn("p-5", compact && "p-4")}>
        {/* Price row */}
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-2xl font-medium text-card-foreground">
            {format(property.price)}
          </span>
          {property.type === "rent" && (
            <span className="text-sm text-muted-foreground">/mo</span>
          )}
        </div>

        {/* Address */}
        <p className="mt-1 truncate text-sm text-muted-foreground">
          {property.address}, {neighbourhoodLabel}, {cityLabel}
        </p>

        {/* Stats row */}
        <div className="mt-4 flex items-center gap-3 text-sm text-card-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Bed className="h-4 w-4 text-gold" />
            <span>
              {property.beds} <span className="text-muted-foreground">bed</span>
            </span>
          </span>
          <span className="h-3 w-px bg-border" aria-hidden />
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-gold" />
            <span>
              {property.baths}{" "}
              <span className="text-muted-foreground">bath</span>
            </span>
          </span>
          <span className="h-3 w-px bg-border" aria-hidden />
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="h-4 w-4 text-gold" />
            <span>
              {property.sqft.toLocaleString()}{" "}
              <span className="text-muted-foreground">sqft</span>
            </span>
          </span>
        </div>

        {/* Features preview */}
        {!compact && previewFeatures.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {previewFeatures.map((f) => (
              <span
                key={f}
                className="inline-flex items-center rounded-full border border-gold/30 bg-gold/5 px-2.5 py-1 text-xs text-muted-foreground"
              >
                {f}
              </span>
            ))}
          </div>
        )}

        {/* Footer CTA */}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <span className="inline-flex items-center gap-1 text-sm font-medium text-gold transition-all group-hover:gap-2">
            View Property
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
          {property.status === "under-offer" && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              Under Offer
            </span>
          )}
          {property.status === "sold" && (
            <span className="rounded-full bg-haven-slate-900 px-2 py-0.5 text-xs text-white">
              Sold
            </span>
          )}
          {property.status === "let" && (
            <span className="rounded-full bg-haven-slate-900 px-2 py-0.5 text-xs text-white">
              Let
            </span>
          )}
        </div>
      </div>
      </Link>
    </motion.div>
  );
}

export const PropertyCard = PropertyCardInner;
export default PropertyCard;