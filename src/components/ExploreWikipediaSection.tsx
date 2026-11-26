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
      className="border-t-2 border-vice-border bg-vice-navy-elevated/60 py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-xs tracking-widest text-vice-cyan uppercase">
              Beyond Vice City
            </p>
            <h2
              id="explore-wiki-heading"
              className="font-display text-3xl tracking-wider text-vice-cream uppercase"
            >
              Explore All of Wikipedia
            </h2>
          </div>

          <a
            href="/random"
            className="inline-flex w-fit items-center gap-2 rounded-xl border-2 border-vice-pink bg-vice-navy px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-neon-pink transition-colors hover:bg-vice-pink focus-visible:outline-2 focus-visible:outline-vice-cyan"
          >
            Random Article &rarr;
          </a>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Today's Featured Article */}
          {featured.tfa && (
            <div className="lg:col-span-5">
              <h3 className="mb-3 font-display text-lg tracking-wider text-vice-orange uppercase">
                Today&apos;s Featured Article
              </h3>
              <Link
                href={getWikiHref(featured.tfa.title)}
                className="vice-card group flex flex-col overflow-hidden rounded-xl bg-vice-cream text-vice-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-vice-cyan"
              >
                {featured.tfa.thumbnail && (
                  <div className="relative h-48 w-full overflow-hidden border-b-2 border-vice-navy bg-vice-navy">
                    <Image
                      src={featured.tfa.thumbnail.source}
                      alt=""
                      fill
                      unoptimized
                      aria-hidden="true"
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="scale-110 object-cover opacity-50 blur-xl"
                    />
                    <Image
                      src={featured.tfa.thumbnail.source}
                      alt={featured.tfa.title}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="relative z-10 object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-5">
                  <h4 className="font-display text-2xl tracking-wide text-vice-navy uppercase group-hover:text-vice-pink transition-colors">
                    {featured.tfa.title}
                  </h4>
                  {featured.tfa.description && (
                    <p className="mt-1 text-xs font-medium text-vice-purple">
                      {featured.tfa.description}
                    </p>
                  )}
                  <p className="mt-2.5 text-sm leading-relaxed text-vice-ink-muted line-clamp-4">
                    {featured.tfa.extract}
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Most Read Today */}
          {featured.mostRead.length > 0 && (
            <div className="lg:col-span-4">
              <h3 className="mb-3 font-display text-lg tracking-wider text-vice-orange uppercase">
                Most Read Today
              </h3>
              <ul className="space-y-2.5">
                {featured.mostRead.slice(0, 5).map((item) => (
                  <li key={item.title}>
                    <Link
                      href={getWikiHref(item.title)}
                      className="flex items-center gap-3 rounded-xl border-2 border-vice-border bg-vice-navy p-3 transition-colors hover:border-vice-pink focus-visible:outline-2 focus-visible:outline-vice-cyan"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-vice-purple font-display text-base text-vice-cream">
                        {item.rank}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-sm text-vice-cream">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="truncate text-xs text-vice-cream/65">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* On This Day */}
          {featured.onThisDay.length > 0 && (
            <div className="lg:col-span-3">
              <h3 className="mb-3 font-display text-lg tracking-wider text-vice-orange uppercase">
                On This Day
              </h3>
              <ul className="space-y-2.5">
                {featured.onThisDay.slice(0, 4).map((entry, idx) => {
                  const primaryPage = entry.pages[0];
                  return (
                    <li
                      key={`${entry.year}-${idx}`}
                      className="rounded-xl border-2 border-vice-border bg-vice-navy p-3"
                    >
                      <span className="inline-block rounded bg-vice-orange/20 px-2 py-0.5 font-display text-sm tracking-wider text-vice-orange">
                        {entry.year}
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-vice-cream/85 line-clamp-3">
                        {entry.text}
                      </p>
                      {primaryPage && (
                        <Link
                          href={getWikiHref(primaryPage.title)}
                          className="mt-1.5 inline-block text-xs font-semibold text-vice-pink hover:underline"
                        >
                          {primaryPage.title} &rarr;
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
