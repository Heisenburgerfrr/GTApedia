/** Reserves room for the results while Wikipedia responds. */
export function SearchResultsSkeleton() {
  return (
    <div role="status" className="editorial-card divide-y divide-vice-lavender/10 overflow-hidden rounded-2xl border border-vice-lavender/12">
      <span className="sr-only">Searching Wikipedia…</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} aria-hidden="true" className="space-y-3 px-5 py-6 motion-safe:animate-pulse sm:px-7">
          <div className="h-5 w-1/3 rounded bg-vice-lavender/15" />
          <div className="h-3 w-4/5 rounded bg-vice-lavender/8" />
        </div>
      ))}
    </div>
  );
}
