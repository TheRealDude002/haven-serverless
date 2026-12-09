"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bed,
  Bath,
  Maximize2,
  Building2,
  Home as HomeIcon,
  Check,
  MapPin,
  Train,
  GraduationCap,
  UtensilsCrossed,
  Trees,
  Calendar,
  Heart,
  Phone,
  Mail,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import type { Property, Agent, NearbyAmenity } from "@/types";
import {
  cn,
  fakeDelay,
  CITY_LABELS,
  NEIGHBOURHOOD_LABELS,
  PROPERTY_TYPE_LABELS,
  LISTING_TYPE_LABELS,
} from "@/lib/utils";
import {
  useFormat,
  useUIStore,
  useShortlistStore,
  useRecentlyViewedStore,
} from "@/store";
import { PropertyCard } from "./PropertyCard";
import { apiUrl } from "@/lib/api";
// ============================================================
// Amenity icon mapping
// ============================================================
const AMENITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Train,
  GraduationCap,
  UtensilsCrossed,
  Trees,
};

function amenityIcon(name: string) {
  return AMENITY_ICONS[name] ?? MapPin;
}

// ============================================================
// Skeletons
// ============================================================
function DetailSkeleton() {
  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4 overflow-y-auto p-6">
        <div className="h-[420px] w-full haven-skeleton rounded-xl" />
        <div className="mt-4 flex gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-16 w-24 haven-skeleton rounded-md"
            />
          ))}
        </div>
        <div className="h-4 w-1/2 haven-skeleton rounded" />
        <div className="h-7 w-3/4 haven-skeleton rounded" />
        <div className="h-4 w-2/3 haven-skeleton rounded" />
        <div className="h-24 w-full haven-skeleton rounded-xl" />
        <div className="h-48 w-full haven-skeleton rounded-xl" />
      </div>
      <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-haven-slate-200 p-6">
        <div className="h-9 w-1/2 haven-skeleton rounded" />
        <div className="mt-3 h-4 w-1/3 haven-skeleton rounded" />
        <div className="mt-5 h-10 w-full haven-skeleton rounded-md" />
        <div className="mt-3 h-10 w-full haven-skeleton rounded-md" />
        <div className="mt-6 h-32 w-full haven-skeleton rounded-xl" />
      </div>
    </div>
  );
}

// ============================================================
// Badges row
// ============================================================
function FeatureBadge({
  active,
  icon: Icon,
  label,
}: {
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  if (!active) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-haven-slate-200 bg-white px-3 py-1 text-xs text-haven-slate-700">
      <Check className="h-3.5 w-3.5 text-haven-gold" />
      {label}
    </span>
  );
}

// ============================================================
// Sticky right panel
// ============================================================
function StickyPanel({ property }: { property: Property }) {
  const format = useFormat();
  const openEnquiry = useUIStore((s) => s.openEnquiry);
  const openDetail = useUIStore((s) => s.openDetail);
  const shortlisted = useShortlistStore((s) => s.has(property.id));
  const toggleShortlist = useShortlistStore((s) => s.toggle);

  const [agent, setAgent] = React.useState<Agent | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetch(apiUrl("/api/agents"))
      .then((r) => r.json())
      .then((res) => {
        if (!mounted) return;
        const found = (res.data as Agent[])?.find(
          (a) => a.id === property.agentId
        );
        setAgent(found ?? null);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [property.agentId]);

  const statusLabel: Record<string, string> = {
    active: "Active",
    "under-offer": "Under Offer",
    sold: "Sold",
    let: "Let",
  };
  const statusColor: Record<string, string> = {
    active: "bg-haven-gold/10 text-haven-gold",
    "under-offer": "bg-haven-off-white text-haven-slate-700",
    sold: "bg-haven-slate-900 text-white",
    let: "bg-haven-slate-900 text-white",
  };

  const handleSave = () => {
    const added = toggleShortlist(property.id);
    toast.success(added ? "Added to shortlist" : "Removed from shortlist");
  };

  return (
    <div className="flex h-full flex-col gap-5 p-6">
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-4xl font-medium text-haven-slate-900">
            {format(property.price)}
          </span>
          {property.type === "rent" && (
            <span className="text-sm text-haven-slate-500">/mo</span>
          )}
        </div>
        <p className="mt-1 text-xs text-haven-slate-500">
          Price converted live — currency selectable from the header.
        </p>
      </div>

      <span
        className={cn(
          "inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-medium",
          statusColor[property.status] ?? statusColor.active
        )}
      >
        {statusLabel[property.status] ?? "Active"}
      </span>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => openEnquiry(property.slug)}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-haven-gold text-sm font-medium text-white transition-colors hover:bg-haven-gold-dark"
        >
          <Calendar className="h-4 w-4" />
          Book Viewing
        </button>
        <button
          type="button"
          onClick={handleSave}
          className={cn(
            "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border text-sm font-medium transition-colors",
            shortlisted
              ? "border-haven-gold/50 bg-haven-gold/5 text-haven-gold"
              : "border-haven-slate-200 text-haven-slate-700 hover:bg-haven-off-white"
          )}
        >
          <Heart
            className={cn(
              "h-4 w-4",
              shortlisted && "fill-haven-gold text-haven-gold"
            )}
          />
          {shortlisted ? "Saved to Shortlist" : "Save to Shortlist"}
        </button>
      </div>

      {agent && (
        <div className="rounded-xl border border-haven-slate-200 bg-white p-4">
          <p className="eyebrow text-haven-slate-500">Listed by</p>
          <div className="mt-3 flex items-center gap-3">
            <img
              src={agent.photo}
              alt={agent.name}
              loading="lazy"
              className="h-14 w-14 rounded-full object-cover"
            />
            <div className="min-w-0">
              <p className="font-display text-lg leading-tight text-haven-slate-900">
                {agent.name}
              </p>
              <p className="truncate text-xs text-haven-slate-500">
                {agent.title}
              </p>
            </div>
          </div>
          <div className="mt-3 space-y-1.5 text-sm">
            <a
              href={`tel:${agent.phone}`}
              className="flex items-center gap-2 text-haven-slate-700 hover:text-haven-gold"
            >
              <Phone className="h-4 w-4 text-haven-gold" />
              {agent.phone}
            </a>
            <a
              href={`mailto:${agent.email}`}
              className="flex items-center gap-2 text-haven-slate-700 hover:text-haven-gold"
            >
              <Mail className="h-4 w-4 text-haven-gold" />
              {agent.email}
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => openDetail(null)}
        className="mt-auto hidden h-10 w-full items-center justify-center rounded-md border border-haven-slate-200 text-sm text-haven-slate-600 transition-colors hover:bg-haven-off-white lg:inline-flex"
      >
        Close
      </button>
    </div>
  );
}

// ============================================================
// Gallery
// ============================================================
function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = React.useState(0);
  const [lightbox, setLightbox] = React.useState(false);
  const safeImages = images.length ? images : ["/logo.svg"];

  const next = () => setActive((i) => (i + 1) % safeImages.length);
  const prev = () =>
    setActive((i) => (i - 1 + safeImages.length) % safeImages.length);

  React.useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, safeImages.length]);

  return (
    <div>
      <button
        type="button"
        aria-label="Open fullscreen image"
        onClick={() => setLightbox(true)}
        className="relative block w-full overflow-hidden rounded-xl"
      >
        <img
          src={safeImages[active]}
          alt={`${title} — image ${active + 1}`}
          loading="lazy"
          className="h-[420px] w-full object-cover"
        />
        {safeImages.length > 1 && (
          <>
            <span
              role="button"
              tabIndex={-1}
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-haven-slate-800 shadow hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </span>
            <span
              role="button"
              tabIndex={-1}
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-haven-slate-800 shadow hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </span>
          </>
        )}
      </button>

      {safeImages.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {safeImages.slice(0, 8).map((src, i) => (
            <button
              key={i}
              type="button"
              aria-label={`View image ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn(
                "h-16 w-24 shrink-0 overflow-hidden rounded-md border-2 transition-colors",
                i === active
                  ? "border-haven-gold"
                  : "border-transparent hover:border-haven-slate-200"
              )}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-6"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            aria-label="Close image viewer"
            onClick={() => setLightbox(false)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={safeImages[active]}
            alt={`${title} — fullscreen`}
            className="max-h-[85vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-5 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-5 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// New development section
// ============================================================
function NewDevelopmentSection({ property }: { property: Property }) {
  if (property.type !== "new-development") return null;
  const devStatusLabel: Record<string, string> = {
    "coming-soon": "Coming Soon",
    "selling-now": "Selling Now",
    "sold-out": "Sold Out",
  };
  return (
    <section className="mt-8">
      <h3 className="font-display text-xl text-haven-slate-900">
        Development Information
      </h3>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-haven-slate-200 bg-white p-4">
          <p className="eyebrow text-haven-slate-500">Status</p>
          <span className="mt-2 inline-flex items-center rounded-full bg-haven-gold/10 px-3 py-1 text-xs font-medium text-haven-gold">
            {devStatusLabel[property.devStatus ?? "selling-now"]}
          </span>
        </div>
        {property.developer && (
          <div className="rounded-xl border border-haven-slate-200 bg-white p-4">
            <p className="eyebrow text-haven-slate-500">Developer</p>
            <p className="mt-2 text-sm text-haven-slate-800">
              {property.developer}
            </p>
          </div>
        )}
        {property.completionDate && (
          <div className="rounded-xl border border-haven-slate-200 bg-white p-4">
            <p className="eyebrow text-haven-slate-500">Completion</p>
            <p className="mt-2 text-sm text-haven-slate-800">
              {new Date(property.completionDate).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
              })}
            </p>
          </div>
        )}
        {typeof property.percentSold === "number" && (
          <div className="rounded-xl border border-haven-slate-200 bg-white p-4">
            <p className="eyebrow text-haven-slate-500">Sold</p>
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-haven-slate-600">
                <span>{property.percentSold}% sold</span>
                <span>{100 - property.percentSold}% available</span>
              </div>
              <Progress
                value={property.percentSold}
                className="mt-2 bg-haven-slate-200"
              />
            </div>
          </div>
        )}
      </div>

      {property.paymentPlan && property.paymentPlan.length > 0 && (
        <div className="mt-4 overflow-hidden rounded-xl border border-haven-slate-200">
          <div className="bg-haven-off-white px-4 py-2 text-xs font-medium uppercase tracking-wider text-haven-slate-600">
            Payment Plan
          </div>
          <Table>
            <TableHeader>
              <TableRow className="border-haven-slate-200">
                <TableHead>Stage</TableHead>
                <TableHead>Percent</TableHead>
                <TableHead>Due</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {property.paymentPlan.map((p) => (
                <TableRow key={p.stage} className="border-haven-slate-200">
                  <TableCell className="font-medium text-haven-slate-800">
                    {p.stage}
                  </TableCell>
                  <TableCell className="text-haven-gold">{p.percent}%</TableCell>
                  <TableCell className="text-haven-slate-600">
                    {p.due}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}

// ============================================================
// Similar properties
// ============================================================
function SimilarProperties({ slug }: { slug: string }) {
  const [items, setItems] = React.useState<Property[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    fakeDelay(400, 700).then(() =>
      fetch(apiUrl(`/api/properties/similar/${slug}`))
        .then((r) => r.json())
        .then((res) => {
          if (!mounted) return;
          setItems((res.data as Property[]) ?? []);
        })
        .catch(() => {})
        .finally(() => mounted && setLoading(false))
    );
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="mt-8">
        <h3 className="font-display text-xl text-haven-slate-900">
          Similar Properties
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-haven-slate-200/60 bg-white shadow-card"
            >
              <div className="h-40 w-full haven-skeleton" />
              <div className="p-4">
                <div className="h-5 w-3/4 haven-skeleton rounded" />
                <div className="mt-2 h-4 w-1/2 haven-skeleton rounded" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!items.length) return null;

  return (
    <section className="mt-8">
      <h3 className="font-display text-xl text-haven-slate-900">
        Similar Properties
      </h3>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <PropertyCard key={p.id} property={p} compact />
        ))}
      </div>
    </section>
  );
}

// ============================================================
// Detail body
// ============================================================
function DetailBody({ property }: { property: Property }) {
  const cityLabel = CITY_LABELS[property.city] ?? property.city;
  const neighLabel =
    NEIGHBOURHOOD_LABELS[property.neighbourhood] ?? property.neighbourhoodName;
  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType] ?? "Property";
  const listingLabel = LISTING_TYPE_LABELS[property.type] ?? "Property";

  const paragraphs = property.description.split(/\n\n+/);
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    `${property.address}, ${cityLabel}`
  )}&output=embed`;

  const stats: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
  }[] = [
    { icon: Bed, label: "Bedrooms", value: String(property.beds) },
    { icon: Bath, label: "Bathrooms", value: String(property.baths) },
    {
      icon: Maximize2,
      label: "Floor area",
      value: `${property.sqft.toLocaleString()} sqft`,
    },
    {
      icon: HomeIcon,
      label: "Type",
      value: typeLabel,
    },
  ];
  if (
    property.propertyType === "apartment" ||
    property.propertyType === "penthouse" ||
    property.propertyType === "studio"
  ) {
    if (property.floor && property.totalFloors) {
      stats.splice(3, 0, {
        icon: Building2,
        label: "Floor",
        value: `${property.floor}/${property.totalFloors}`,
      });
    }
  }

  return (
    <div className="space-y-2">
      <Gallery images={property.images} title={property.title} />

      <nav className="mt-6 text-xs text-haven-slate-500">
        Home / Properties / {cityLabel} / {neighLabel}
      </nav>

      <h2 className="mt-1 font-display text-3xl font-medium text-haven-slate-900">
        {property.title}
      </h2>
      <p className="flex items-center gap-1.5 text-sm text-haven-slate-600">
        <MapPin className="h-4 w-4 text-haven-gold" />
        {property.address}, {neighLabel}, {cityLabel}
      </p>

      {/* Badges row */}
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="inline-flex items-center rounded-full border border-haven-slate-200 bg-white px-3 py-1 text-xs text-haven-slate-700">
          {listingLabel}
        </span>
        <FeatureBadge
          active={property.newBuild}
          icon={Check}
          label="New Build"
        />
        <FeatureBadge
          active={property.furnished}
          icon={Check}
          label="Furnished"
        />
        <FeatureBadge
          active={property.petFriendly}
          icon={Check}
          label="Pet Friendly"
        />
        <FeatureBadge
          active={property.parking}
          icon={Check}
          label="Parking"
        />
        <FeatureBadge active={property.garden} icon={Check} label="Garden" />
      </div>

      {/* Stats bar */}
      <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-haven-off-white p-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.slice(0, 5).map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="flex flex-col gap-1">
              <Icon className="h-4 w-4 text-haven-gold" />
              <span className="text-base font-medium text-haven-slate-900">
                {s.value}
              </span>
              <span className="text-xs text-haven-slate-500">{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Description */}
      <section className="mt-8">
        <h3 className="font-display text-xl text-haven-slate-900">
          About this property
        </h3>
        <div className="mt-3 space-y-4 text-sm leading-relaxed text-haven-slate-700">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {/* Key features */}
      {property.features.length > 0 && (
        <section className="mt-8">
          <h3 className="font-display text-xl text-haven-slate-900">
            Key Features
          </h3>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {property.features.map((f) => (
              <li
                key={f}
                className="flex items-start gap-2 text-sm text-haven-slate-700"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-haven-gold" />
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Floorplan */}
      {property.floorplan && (
        <section className="mt-8">
          <h3 className="font-display text-xl text-haven-slate-900">
            Floorplan
          </h3>
          <div className="mt-3 overflow-hidden rounded-xl border border-haven-slate-200">
            <img
              src={property.floorplan}
              alt={`${property.title} — floorplan`}
              loading="lazy"
              className="w-full bg-haven-off-white object-contain"
            />
          </div>
        </section>
      )}

      {/* Map */}
      <section className="mt-8">
        <h3 className="font-display text-xl text-haven-slate-900">Location</h3>
        <iframe
          title={`Map of ${property.address}`}
          src={mapSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="mt-3 h-72 w-full rounded-xl border border-haven-slate-200"
        />
      </section>

      {/* Nearby amenities */}
      {property.nearbyAmenities.length > 0 && (
        <section className="mt-8">
          <h3 className="font-display text-xl text-haven-slate-900">
            Nearby Amenities
          </h3>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {property.nearbyAmenities.map((a: NearbyAmenity, i) => {
              const Icon = amenityIcon(a.icon);
              return (
                <li
                  key={`${a.name}-${i}`}
                  className="flex items-center gap-3 rounded-lg border border-haven-slate-200 bg-white px-3 py-2"
                >
                  <Icon className="h-4 w-4 text-haven-gold" />
                  <span className="text-sm text-haven-slate-700">{a.name}</span>
                  <span className="ml-auto text-xs text-haven-slate-500">
                    {a.distance}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <NewDevelopmentSection property={property} />

      <SimilarProperties slug={property.slug} />
    </div>
  );
}

// ============================================================
// Mobile bottom bar
// ============================================================
function MobileBottomBar({ property }: { property: Property }) {
  const format = useFormat();
  const openEnquiry = useUIStore((s) => s.openEnquiry);
  return (
    <div className="sticky bottom-0 left-0 right-0 z-10 flex items-center justify-between gap-3 border-t border-haven-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
      <div>
        <p className="font-display text-xl text-haven-slate-900">
          {format(property.price)}
          {property.type === "rent" && (
            <span className="text-sm text-haven-slate-500">/mo</span>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={() => openEnquiry(property.slug)}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-haven-gold px-5 text-sm font-medium text-white"
      >
        <Calendar className="h-4 w-4" />
        Book Viewing
      </button>
    </div>
  );
}

// ============================================================
// Main modal
// ============================================================
export function PropertyDetailModal() {
  const slug = useUIStore((s) => s.detailPropertySlug);
  const openDetail = useUIStore((s) => s.openDetail);
  const pushRecent = useRecentlyViewedStore((s) => s.push);

  const [property, setProperty] = React.useState<Property | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Reset + fetch whenever slug changes
  React.useEffect(() => {
    if (!slug) {
      setProperty(null);
      setLoading(true);
      return;
    }
    let mounted = true;
    setLoading(true);
    setProperty(null);
    fakeDelay(400, 800).then(() =>
      fetch(apiUrl(`/api/properties/${slug}`))
        .then((r) => r.json())
        .then((res) => {
          if (!mounted) return;
          if (res.data) {
            setProperty(res.data as Property);
            pushRecent((res.data as Property).id);
          }
        })
        .catch(() => {})
        .finally(() => mounted && setLoading(false))
    );
    return () => {
      mounted = false;
    };
  }, [slug, pushRecent]);

  const open = Boolean(slug);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && openDetail(null)}>
      <DialogContent
        showCloseButton={false}
        className="max-w-6xl gap-0 overflow-hidden rounded-2xl border-haven-slate-200 p-0 sm:max-w-6xl"
      >
        <DialogTitle className="sr-only">
          {property?.title ?? "Property detail"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Property detail including images, features, location and contact.
        </DialogDescription>

        <div className="relative h-[90vh] w-full overflow-hidden">
          {/* Custom close button */}
          <button
            type="button"
            aria-label="Close property detail"
            onClick={() => openDetail(null)}
            className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-haven-slate-700 shadow backdrop-blur transition-colors hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>

          {loading || !property ? (
            <DetailSkeleton />
          ) : (
            <div className="grid h-full grid-cols-1 lg:grid-cols-3">
              {/* Left: scrollable body */}
              <div className="lg:col-span-2 h-full overflow-y-auto px-6 pb-24 pt-6 lg:pb-6">
                <DetailBody property={property} />
              </div>
              {/* Right: sticky panel (desktop) */}
              <aside className="hidden lg:block lg:col-span-1 h-full overflow-y-auto border-l border-haven-slate-200 bg-haven-off-white">
                <StickyPanel property={property} />
              </aside>
              {/* Mobile: sticky bottom bar */}
              <MobileBottomBar property={property} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default PropertyDetailModal;
