function ShimmerBlock({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#1A2945]/80 ${className}`}
    />
  );
}

export function FlightCardsSkeleton({ count = 3 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading flights">
      <div className="flex items-center justify-between px-1">
        <ShimmerBlock className="h-4 w-32" />
        <ShimmerBlock className="h-3 w-24" />
      </div>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="glass-panel rounded-2xl p-4 sm:p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShimmerBlock className="h-9 w-9 rounded-xl" />
              <div className="space-y-1.5">
                <ShimmerBlock className="h-4 w-28" />
                <ShimmerBlock className="h-3 w-20" />
              </div>
            </div>
            <ShimmerBlock className="h-6 w-20 rounded-full" />
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            <div className="space-y-2">
              <ShimmerBlock className="h-6 w-20" />
              <ShimmerBlock className="h-3 w-28" />
            </div>
            <ShimmerBlock className="h-4 w-16" />
            <div className="flex flex-col items-end space-y-2">
              <ShimmerBlock className="h-6 w-20" />
              <ShimmerBlock className="h-3 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AirportDashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading airport dashboard">
      <div className="glass-panel rounded-2xl p-5">
        <ShimmerBlock className="mb-2 h-6 w-64" />
        <ShimmerBlock className="h-4 w-44" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-panel rounded-2xl p-4">
            <ShimmerBlock className="mb-2 h-3 w-20" />
            <ShimmerBlock className="h-7 w-12" />
          </div>
        ))}
      </div>
      <FlightCardsSkeleton count={4} />
    </div>
  );
}
