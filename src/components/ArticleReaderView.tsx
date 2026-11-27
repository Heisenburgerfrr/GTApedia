import Image from "next/image";
import { ArticleBody } from "@/components/ArticleBody";
import { ArticleToc } from "@/components/ArticleToc";
import { siteConfig } from "@/config/site";
import type { WikiSummary } from "@/lib/wiki";
import type { CleanedArticle } from "@/lib/wiki-cleaner";

interface ArticleReaderViewProps {
  requestedTitle: string;
  canonicalTitle: string;
  canonicalUrl: string;
  summary: WikiSummary | null;
  isDisambiguation: boolean;
  cleaned: CleanedArticle;
}

/** Presents the same article layout for cached and browser-fetched Wikipedia pages. */
export function ArticleReaderView({
  requestedTitle, canonicalTitle, canonicalUrl, summary, isDisambiguation, cleaned,
}: ArticleReaderViewProps) {
  const title = summary?.title ?? canonicalTitle;
  const thumbnail = cleaned.infoboxHtml?.includes("<img") ? null : summary?.thumbnail;
  const hasContents = cleaned.toc.length > 0;
  const wasRedirected = canonicalTitle.toLowerCase() !== requestedTitle.toLowerCase();
  const sourceLink = "font-semibold text-vice-purple underline decoration-vice-purple/45 underline-offset-4 hover:text-vice-navy focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-purple";

  return (
    <article>
      <header className="relative isolate border-b border-vice-lavender/12 bg-vice-navy-top">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="home-hero-art absolute inset-y-0 right-0 w-full bg-[url('/brand/hero-bg.webp')] bg-cover bg-[center_62%] opacity-35 md:w-3/4 md:opacity-55" />
          <div className="home-hero-shade absolute inset-0" />
        </div>
        <div className="editorial-section relative flex min-h-48 flex-wrap items-center justify-between gap-5 py-7 sm:min-h-55 sm:py-10 md:flex-nowrap">
          <div className="min-w-0 flex-1 basis-full md:basis-auto">
            <p className="font-script text-2xl leading-tight text-vice-pink sm:text-3xl">
              From {siteConfig.name}, the free encyclopedia
            </p>
            <h1 className="mt-2 max-w-[40ch] font-display text-[clamp(2.35rem,5.8vw,4.75rem)] leading-[1.08] font-bold tracking-tight text-vice-lavender [overflow-wrap:anywhere]">
              {title}
            </h1>
            {summary?.description && (
              <p className="mt-3 max-w-prose text-base leading-relaxed text-vice-lavender-muted sm:text-lg">{summary.description}</p>
            )}
            {wasRedirected && (
              <p className="mt-2 text-sm text-vice-lavender-muted [overflow-wrap:anywhere]">Redirected from {requestedTitle}</p>
            )}
          </div>
          {thumbnail && (
            <Image
              src={thumbnail.source}
              alt={title}
              width={thumbnail.width}
              height={thumbnail.height}
              unoptimized
              className="max-h-28 w-auto max-w-full rounded-xl border border-vice-lavender/15 object-contain md:max-h-36 md:max-w-52"
            />
          )}
        </div>
      </header>

      <div className={`editorial-section py-6 sm:py-8 ${hasContents ? "lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-6 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-8" : ""}`}>
        {hasContents && (
          <div className="min-w-0 lg:sticky lg:top-21">
            <ArticleToc items={cleaned.toc} />
          </div>
        )}
        <div className={`min-w-0 rounded-2xl border border-vice-navy/10 bg-vice-cream p-4 text-vice-ink sm:p-7 lg:p-9 ${hasContents ? "" : "mx-auto max-w-5xl"}`}>
          {isDisambiguation && (
            <div className="mb-5 rounded-xl border border-vice-purple/20 bg-vice-cream-muted px-4 py-3">
              <p className="font-semibold text-vice-navy">Choose a topic</p>
              <p className="mt-1 text-sm text-vice-ink-muted">Several Wikipedia articles share this title. Select an entry below.</p>
            </div>
          )}
          <ArticleBody
            key={canonicalTitle}
            leadFirstParaHtml={cleaned.leadFirstParaHtml}
            leadRestHtml={cleaned.leadRestHtml}
            sections={cleaned.sections}
            infoboxHtml={cleaned.infoboxHtml}
          />
          <footer className="mt-10 clear-both border-t border-vice-navy/15 pt-5 text-sm leading-relaxed text-vice-ink-muted">
            <p>{siteConfig.attribution}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              <a href={canonicalUrl} target="_blank" rel="noopener noreferrer" className={sourceLink}>
                View original on Wikipedia
              </a>
              <a href={`${canonicalUrl}?action=history`} target="_blank" rel="noopener noreferrer" className={sourceLink}>
                Revision history
              </a>
            </div>
            {cleaned.imageCredits.length > 0 && (
              <p className="mt-3 [overflow-wrap:anywhere]">
                Media credits{" "}
                {cleaned.imageCredits.slice(0, 5).map((credit, index) => (
                  <span key={`${credit.fileUrl}-${index}`}>
                    {index > 0 && ", "}
                    <a href={credit.fileUrl} target="_blank" rel="noopener noreferrer" className={sourceLink}>
                      {credit.alt.slice(0, 40) || "Image"}
                    </a>
                  </span>
                ))}
              </p>
            )}
          </footer>
        </div>
      </div>
    </article>
  );
}
