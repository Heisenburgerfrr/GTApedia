export function ArticleSkeleton() {
  return (
    <div>
      {/* Hero Skeleton */}
      <div className="border-b border-vice-border/60 bg-vice-navy-top/60 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto flex max-w-[1520px] flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="w-full max-w-2xl space-y-3">
            <div className="h-5 w-48 animate-pulse rounded-md bg-vice-navy-elevated" />
            <div className="h-12 w-3/4 animate-pulse rounded-xl bg-vice-navy-elevated" />
            <div className="h-5 w-1/2 animate-pulse rounded-md bg-vice-navy-elevated" />
          </div>
          <div className="h-36 w-52 shrink-0 animate-pulse rounded-2xl bg-vice-navy-elevated" />
        </div>
      </div>

      {/* Body Skeleton */}
      <div className="mx-auto max-w-[1520px] px-4 py-8 sm:px-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="mb-6 h-12 animate-pulse rounded-2xl border border-vice-border/60 bg-vice-navy-elevated lg:mb-0 lg:h-96" />
        <div className="space-y-4 rounded-2xl border border-vice-border/60 bg-vice-navy-elevated/70 p-6 sm:p-10">
          <div className="h-5 w-full animate-pulse rounded bg-vice-navy" />
          <div className="h-5 w-11/12 animate-pulse rounded bg-vice-navy" />
          <div className="h-5 w-4/5 animate-pulse rounded bg-vice-navy" />
          <div className="mt-6 h-48 w-full animate-pulse rounded-xl bg-vice-navy" />
          <div className="h-5 w-full animate-pulse rounded bg-vice-navy" />
          <div className="h-5 w-5/6 animate-pulse rounded bg-vice-navy" />
        </div>
      </div>
    </div>
  );
}
