// Soft grey placeholders shown while content loads, instead of a blank space.
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

// A grid of bundle-card shaped placeholders.
export function BundleGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card !p-4 sm:!p-5" aria-hidden="true">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="mt-2 h-3 w-12" />
          <Skeleton className="mt-4 h-6 w-24" />
          <Skeleton className="mt-2 h-3 w-20" />
          <Skeleton className="mt-4 h-9 w-full !rounded-full" />
        </div>
      ))}
    </>
  );
}

// A grid of product-card shaped placeholders (image on top, text below).
export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden !p-0" aria-hidden="true">
          <Skeleton className="aspect-square w-full !rounded-none" />
          <div className="p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="mt-2 h-4 w-1/3" />
          </div>
        </div>
      ))}
    </>
  );
}

// Summary cards + a table block, for dashboards.
export function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-7 w-48" />
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-7 w-28" />
          </div>
        ))}
      </div>
      <div className="card mt-6 space-y-3">
        {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-5 w-full" />)}
      </div>
    </div>
  );
}
