import Image from "next/image";
import Link from "next/link";
import { ArticleTileThumbnail } from "@/components/ArticleTileThumbnail";
import { getWikiHref, type WikiFeaturedFeed } from "@/lib/wiki";

interface ExploreWikipediaSectionProps {
  featured: WikiFeaturedFeed | null;
}

function previewText(text: string, maxWords: number) {
  const words = text.trim().split(/\s+/);
  return words.length <= maxWords ? text : `${words.slice(0, maxWords).join(" ")}…`;
}

/** Presents three quick ways to discover articles beyond the GTA Hub. */
export function ExploreWikipediaSection({ featured }: ExploreWikipediaSectionProps) {
  const panelCount = featured
    ? Number(Boolean(featured.tfa)) + Number(featured.mostRead.length > 0) + Number(featured.onThisDay.length > 0)
    : 0;
  return (
    <section aria-labelledby="explore-wiki-heading" className="border-t border-vice-lavender/10 py-12 sm:py-16">
      <div className="editorial-section homepage-editorial">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 sm:mb-7">
          <h2 id="explore-wiki-heading" className="scroll-mt-24 text-2xl font-semibold tracking-tight text-vice-pink sm:text-4xl">
            Explore Wikipedia
          </h2>
          <a href="/random" className="inline-flex min-h-11 items-center rounded-full bg-vice-pink px-4 text-sm font-semibold text-vice-navy transition-colors hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
            Random article
          </a>
        </div>

        {!featured && (
          <div role="status" className="editorial-card rounded-2xl border border-vice-lavender/12 p-5 text-vice-lavender-muted sm:p-6">
            Loading Wikipedia highlights…
          </div>
        )}
        {featured && panelCount === 0 && (
          <div className="editorial-card rounded-2xl border border-vice-lavender/12 p-5 sm:p-6">
            <p className="text-vice-lavender-muted">The discovery feed is unavailable right now. You can still search Wikipedia or open a random article.</p>
            <Link href="/search" className="mt-2 inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-vice-pink underline underline-offset-4 hover:text-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
              Search Wikipedia
            </Link>
          </div>
        )}
        {featured && panelCount > 0 && <div
          className={`wiki-discovery-grid grid ${
            panelCount > 1 ? "swipe-track auto-cols-[min(82%,23rem)] grid-flow-col gap-3.5 overflow-x-auto overscroll-x-contain scroll-px-1 snap-x snap-proximity p-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vice-pink md:auto-cols-auto md:grid-cols-2 md:grid-flow-row md:gap-5 md:overflow-visible md:snap-none md:p-0 [&>*]:snap-start" : "grid-cols-1"
          }`}
          role="region"
          aria-labelledby="explore-wiki-heading"
          tabIndex={panelCount > 1 ? 0 : undefined}
        >
          {featured.tfa && (
            <Link
              href={getWikiHref(featured.tfa.title)}
              prefetch={false}
              className={`wiki-discovery-feature editorial-card editorial-article group border border-vice-lavender/12 ${panelCount === 3 ? "md:row-span-2" : ""}`}
              aria-labelledby="wikipedia-featured-title"
            >
              <div className="editorial-artwork md:grow md:shrink-0" aria-hidden="true">
                <ArticleTileThumbnail title={featured.tfa.title} thumbnail={featured.tfa.thumbnail} />
              </div>
              <div className="p-5 sm:p-6 xl:p-8">
                <p className="mb-2 text-xs font-semibold tracking-wide text-vice-pink uppercase">Featured article</p>
                <h3 id="wikipedia-featured-title" className="text-xl leading-tight font-semibold tracking-tight text-vice-lavender [overflow-wrap:anywhere] group-hover:text-vice-pink sm:text-2xl xl:text-3xl">
                  {featured.tfa.title}
                </h3>
                {(featured.tfa.extract || featured.tfa.description) && (
                  <p className="mt-3 text-sm leading-relaxed text-vice-lavender-muted sm:text-base">
                    {previewText(featured.tfa.extract || featured.tfa.description || "", 22)}
                  </p>
                )}
                <span className="mt-4 inline-flex text-sm font-semibold text-vice-pink underline decoration-vice-pink/45 underline-offset-4 sm:mt-5">
                  Read the article
                </span>
              </div>
            </Link>
          )}

          {featured.mostRead.length > 0 && (
            <section aria-labelledby="wikipedia-most-read" className="editorial-card min-w-0 rounded-2xl border border-vice-lavender/12 p-4 sm:p-5 xl:p-6">
              <h3 id="wikipedia-most-read" className="editorial-article-title mb-2 px-1">Most read</h3>
              <ol className="divide-y divide-vice-lavender/12">
                {featured.mostRead.slice(0, 3).map((item) => (
                  <li key={item.title}>
                    <Link href={getWikiHref(item.title)} prefetch={false} className="group flex min-h-16 items-center gap-2.5 rounded-lg px-1 py-2.5 transition-colors hover:bg-vice-lavender/5 focus-visible:outline-2 focus-visible:outline-vice-pink sm:gap-3">
                      <span aria-hidden="true" className="w-5 shrink-0 text-center text-sm font-semibold text-vice-pink tabular-nums">{item.rank}</span>
                      {item.thumbnail && (
                        <Image src={item.thumbnail.source} width={44} height={44} unoptimized alt="" className="size-9 shrink-0 rounded-md bg-vice-navy object-cover sm:size-11" />
                      )}
                      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <p className="text-sm leading-snug font-semibold text-vice-lavender group-hover:text-vice-pink sm:text-base">{item.title}</p>
                        {(item.description || item.extract) && (
                          <p className="mt-1 line-clamp-2 text-xs leading-snug text-vice-lavender-muted sm:text-sm">{previewText(item.description || item.extract, 12)}</p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {featured.onThisDay.length > 0 && (
            <section aria-labelledby="wikipedia-on-this-day" className="editorial-card min-w-0 rounded-2xl border border-vice-lavender/12 p-4 sm:p-5 xl:p-6">
              <h3 id="wikipedia-on-this-day" className="editorial-article-title">On this day</h3>
              <ul className="mt-2 divide-y divide-vice-lavender/15">
                {featured.onThisDay.slice(0, 2).map((entry) => {
                  const article = entry.pages[0];
                  return (
                    <li key={`${entry.year}-${entry.text}`} className="relative grid grid-cols-[3.25rem_minmax(0,1fr)] items-start gap-2 py-3.5 sm:grid-cols-[3.75rem_minmax(0,1fr)] sm:gap-3">
                      <span className="justify-self-start rounded-full bg-vice-pink/10 px-2 py-1 text-xs font-semibold text-vice-pink tabular-nums">{entry.year}</span>
                      <div className="min-w-0 [overflow-wrap:anywhere]">
                        {article && (
                          <Link href={getWikiHref(article.title)} prefetch={false} className="block text-sm leading-snug font-semibold text-vice-lavender after:absolute after:inset-0 after:rounded-lg hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-vice-pink sm:text-base">
                            {article.title}
                          </Link>
                        )}
                        <p className={`line-clamp-2 text-sm leading-relaxed text-vice-lavender-muted ${article ? "mt-1" : ""}`}>
                          {previewText(entry.text, article ? 14 : 20)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>}
      </div>
    </section>
  );
}
