import Image from "next/image";
import Link from "next/link";
import { getWikiHref, type WikiFeaturedFeed } from "@/lib/wiki";

interface ExploreWikipediaSectionProps {
  featured: WikiFeaturedFeed;
}

export function ExploreWikipediaSection({
  featured,
}: ExploreWikipediaSectionProps) {
  const hasContent =
    Boolean(featured.tfa) ||
    featured.mostRead.length > 0 ||
    featured.onThisDay.length > 0;

  if (!hasContent) {
    return null;
  }

  return (
    <section
      aria-labelledby="explore-wiki-heading"
      className="overflow-x-clip border-t border-vice-border/40 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Rockstar Featured News style header */}
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2
            id="explore-wiki-heading"
            className="font-sans text-2xl font-semibold tracking-tight text-vice-pink sm:text-4xl"
          >
            Explore All of Wikipedia
          </h2>

          <a
            href="/random"
            className="inline-flex shrink-0 items-center gap-1.5 font-sans text-sm font-medium text-vice-cream/90 transition-colors hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-vice-cyan sm:text-base"
          >
            <span>Random Article</span>
            <span aria-hidden="true">&rarr;</span>
          </a>
        </div>

        {/* Equal 3-column editorial card grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Card 1: Today's Featured Article */}
          {featured.tfa && (
            <Link
              href={getWikiHref(featured.tfa.title)}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-vice-border/60 bg-vice-navy-elevated transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-vice-pink/80 hover:shadow-neon-pink focus-visible:outline-2 focus-visible:outline-vice-cyan"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-vice-navy">
                {featured.tfa.thumbnail ? (
                  <>
                    <Image
                      src={featured.tfa.thumbnail.source}
                      alt=""
                      fill
                      unoptimized
                      aria-hidden="true"
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="scale-110 object-cover opacity-50 blur-xl"
                    />
                    <Image
                      src={featured.tfa.thumbnail.source}
                      alt={featured.tfa.title}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="relative z-10 object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-sunset-gradient p-6 text-center">
                    <span className="font-display text-3xl tracking-wider text-vice-cream uppercase">
                      {featured.tfa.title}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-vice-pink uppercase">
                    Today&apos;s Featured Article
                  </p>
                  <h3 className="mt-2 font-sans text-xl font-semibold leading-snug text-vice-cream transition-colors group-hover:text-vice-yellow">
                    {featured.tfa.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-vice-cream/75 line-clamp-3">
                    {featured.tfa.extract}
                  </p>
                </div>
                {featured.tfa.description && (
                  <p className="mt-4 text-sm text-vice-cream/55">
                    {featured.tfa.description}
                  </p>
                )}
              </div>
            </Link>
          )}

          {/* Card 2: Most Read Today */}
          {featured.mostRead.length > 0 && (
            <div className="flex min-w-0 flex-col rounded-2xl border border-vice-border/60 bg-vice-navy-elevated p-6">
              <p className="text-xs font-semibold tracking-wider text-vice-pink uppercase">
                Trending Now
              </p>
              <h3 className="mt-1.5 font-sans text-xl font-semibold text-vice-cream">
                Most Read Today
              </h3>

              <ul className="mt-4 flex flex-1 flex-col divide-y divide-vice-border/50">
                {featured.mostRead.slice(0, 5).map((item) => (
                  <li key={item.title} className="min-w-0">
                    <Link
                      href={getWikiHref(item.title)}
                      className="group -mx-2 flex items-center gap-3.5 rounded-xl px-2 py-3 transition-all duration-200 ease-out hover:translate-x-1 hover:bg-vice-navy/75 focus-visible:outline-2 focus-visible:outline-vice-cyan"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-vice-navy font-sans text-sm font-bold text-vice-pink transition-colors duration-200 group-hover:bg-vice-pink group-hover:text-vice-navy">
                        {item.rank}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-medium text-vice-cream transition-colors duration-200 group-hover:text-vice-yellow">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="truncate text-sm text-vice-cream/60">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-sm text-vice-pink opacity-0 -translate-x-1 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                      >
                        &rarr;
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Card 3: On This Day */}
          {featured.onThisDay.length > 0 && (
            <div className="flex min-w-0 flex-col rounded-2xl border border-vice-border/60 bg-vice-navy-elevated p-6 md:col-span-2 lg:col-span-1">
              <p className="text-xs font-semibold tracking-wider text-vice-pink uppercase">
                History Archive
              </p>
              <h3 className="mt-1.5 font-sans text-xl font-semibold text-vice-cream">
                On This Day
              </h3>

              <ul className="mt-4 flex flex-1 flex-col divide-y divide-vice-border/50">
                {featured.onThisDay.slice(0, 3).map((entry, idx) => {
                  const primaryPage = entry.pages[0];
                  return (
                    <li
                      key={`${entry.year}-${idx}`}
                      className="-mx-2 min-w-0 rounded-xl px-2 py-3.5 transition-colors duration-200 hover:bg-vice-navy/60"
                    >
                      <span className="text-sm font-semibold text-vice-orange">
                        {entry.year}
                      </span>
                      <p className="mt-1 break-words text-sm leading-relaxed text-vice-cream/80 line-clamp-3">
                        {entry.text}
                      </p>
                      {primaryPage && (
                        <Link
                          href={getWikiHref(primaryPage.title)}
                          className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-vice-pink transition-transform duration-200 hover:translate-x-1 hover:underline"
                        >
                          <span>{primaryPage.title}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
