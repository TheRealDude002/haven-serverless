"use client";

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="haven-skeleton h-56 w-full" />
      <div className="space-y-3 p-5">
        <div className="haven-skeleton h-5 w-3/4 rounded" />
        <div className="haven-skeleton h-7 w-1/2 rounded" />
        <div className="mt-4 flex gap-2">
          <div className="haven-skeleton h-4 w-16 rounded" />
          <div className="haven-skeleton h-4 w-16 rounded" />
          <div className="haven-skeleton h-4 w-16 rounded" />
        </div>
        <div className="haven-skeleton mt-4 h-4 w-2/3 rounded" />
      </div>
    </div>
  );
}

export default PropertyCardSkeleton;
