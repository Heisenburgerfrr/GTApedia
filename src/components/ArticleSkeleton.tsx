/** Reserves the article title, contents, and reading area while content loads. */
export function ArticleSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading article…</span>
      <div aria-hidden="true" className="border-b border-vice-lavender/12 bg-vice-navy-top">
        <div className="editorial-section flex min-h-48 flex-col justify-center gap-4 py-7 motion-safe:animate-pulse sm:min-h-55 sm:py-10">
          <div className="h-4 w-24 rounded bg-vice-pink/15" />
          <div className="h-10 w-3/4 max-w-xl rounded-lg bg-vice-lavender/12 sm:h-14" />
          <div className="h-4 w-1/2 max-w-xs rounded bg-vice-lavender/10" />
        </div>
      </div>

      <div aria-hidden="true" className="editorial-section py-6 sm:py-8 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-6 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-8">
        <div className="editorial-card mb-5 h-12 rounded-2xl border border-vice-lavender/15 motion-safe:animate-pulse lg:mb-0 lg:h-72" />
        <div className="space-y-4 rounded-2xl bg-vice-cream p-4 motion-safe:animate-pulse sm:p-7 lg:p-9">
          <div className="h-4 w-full rounded bg-vice-ink/10" />
          <div className="h-4 w-11/12 rounded bg-vice-ink/10" />
          <div className="h-4 w-4/5 rounded bg-vice-ink/10" />
          <div className="mt-7 h-10 rounded-lg bg-vice-pink/25" />
          <div className="h-4 w-full rounded bg-vice-ink/10" />
          <div className="h-4 w-5/6 rounded bg-vice-ink/10" />
        </div>
      </div>
    </div>
  );
}
