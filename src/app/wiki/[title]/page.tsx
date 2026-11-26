import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import {
  getArticleHtml,
  getSummary,
  getWikiHref,
  searchWiki,
} from "@/lib/wiki";
import { cleanArticleHtml } from "@/lib/wiki-cleaner";
import { ArticleToc } from "@/components/ArticleToc";
import { ArticleBody } from "@/components/ArticleBody";
import { WikiLinkWrapper } from "@/components/WikiLinkWrapper";
import { PalmSilhouettes } from "@/components/PalmSilhouettes";

function decodeParamTitle(raw: string): string {
  try {
    return decodeURIComponent(raw).replace(/_/g, " ").trim();
  } catch {
    return raw.replace(/_/g, " ").trim();
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/wiki/[title]">): Promise<Metadata> {
  const { title: rawTitle } = await params;
  const decodedTitle = decodeParamTitle(rawTitle);
  const res = await getSummary(decodedTitle);

  if (!res.ok) {
    return {
      title: decodedTitle,
      description: `Read ${decodedTitle} on ${siteConfig.name}.`,
    };
  }

  const summary = res.data;
  const ogImages = summary.thumbnail
    ? [{ url: summary.thumbnail.source, alt: summary.title }]
    : undefined;

  return {
    title: summary.title,
    description:
      summary.description ??
      (summary.extract ? summary.extract.slice(0, 160) : siteConfig.description),
    openGraph: {
      title: `${summary.title} | ${siteConfig.name}`,
      description: summary.description ?? siteConfig.description,
      images: ogImages,
    },
  };
}

async function MissingArticle({ requestedTitle }: { requestedTitle: string }) {
  const suggestionsRes = await searchWiki(requestedTitle, 6);
  const suggestions = suggestionsRes.ok ? suggestionsRes.data.results : [];

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
        <p className="font-display text-sm tracking-widest text-vice-pink uppercase">
          404 &bull; Intel Not Found
        </p>
        <h1 className="mt-1 font-display text-4xl tracking-wide text-vice-navy uppercase sm:text-5xl">
          &ldquo;{requestedTitle}&rdquo; is not on Wikipedia
        </h1>
        <p className="mt-3 text-base leading-relaxed text-vice-ink-muted">
          No Wikipedia article matched that exact title. Try one of these related
          articles or search for another topic.
        </p>

        {suggestions.length > 0 && (
          <div className="mt-6">
            <h2 className="font-display text-xl tracking-wider text-vice-purple uppercase">
              Did you mean?
            </h2>
            <ul className="mt-3 space-y-2">
              {suggestions.map((item) => (
                <li key={item.pageid}>
                  <Link
                    href={getWikiHref(item.title)}
                    className="block rounded-xl border-2 border-vice-navy bg-vice-cream-muted px-4 py-3 font-semibold text-vice-navy transition-colors hover:border-vice-pink hover:text-vice-pink"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-xl border-2 border-vice-navy bg-sunset-gradient px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-hard"
          >
            Back to Home
          </Link>
          <Link
            href={`/search?q=${encodeURIComponent(requestedTitle)}`}
            className="rounded-xl border-2 border-vice-navy bg-vice-cream px-5 py-2.5 font-display text-lg tracking-wider text-vice-navy uppercase hover:bg-vice-cream-muted"
          >
            Search &ldquo;{requestedTitle}&rdquo;
          </Link>
        </div>
      </div>
    </section>
  );
}

async function ArticleContent({
  params,
}: {
  params: PageProps<"/wiki/[title]">["params"];
}) {
  const { title: rawTitle } = await params;
  const requestedTitle = decodeParamTitle(rawTitle);
  const [summaryRes, htmlRes] = await Promise.all([
    getSummary(requestedTitle),
    getArticleHtml(requestedTitle),
  ]);

  if (!htmlRes.ok) {
    if (htmlRes.error.code === "NOT_FOUND") {
      return <MissingArticle requestedTitle={requestedTitle} />;
    }
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="vice-card rounded-2xl bg-vice-cream p-8 text-vice-ink">
          <h1 className="font-display text-4xl text-vice-navy uppercase">
            Signal Interrupted
          </h1>
          <p className="mt-3 text-base text-vice-ink-muted">
            {htmlRes.error.message}
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl border-2 border-vice-navy bg-sunset-gradient px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-hard"
          >
            Back to Home
          </Link>
        </div>
      </section>
    );
  }

  const summary = summaryRes.ok ? summaryRes.data : null;
  const article = htmlRes.data;
  const displayTitle = summary?.title ?? article.canonicalTitle;
  const isDisambiguation = summary?.pageType === "disambiguation";
  const wasRedirected =
    article.canonicalTitle.toLowerCase() !== requestedTitle.toLowerCase();

  const cleaned = cleanArticleHtml(article.html, { isDisambiguation });
  const historyUrl = `${article.canonicalUrl}?action=history`;

  return (
    <article>
      {/* Hero Banner */}
      <header className="relative overflow-hidden border-b-2 border-vice-purple/60 bg-sunset-hero px-4 py-7 sm:px-6 sm:py-9">
        <PalmSilhouettes />
        <div className="relative z-10 mx-auto flex max-w-[1520px] flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-script text-xl text-vice-yellow drop-shadow-sm sm:text-2xl">
                From GTApedia, the free encyclopedia
              </span>
              {wasRedirected && (
                <span className="rounded-md border border-vice-cream/25 bg-vice-navy/75 px-2.5 py-0.5 text-xs text-vice-cream">
                  Redirected from {requestedTitle}
                </span>
              )}
              {isDisambiguation && (
                <span className="rounded-md bg-vice-cyan px-2.5 py-0.5 font-display text-xs tracking-wider text-vice-navy uppercase">
                  Disambiguation
                </span>
              )}
            </div>

            <h1 className="mt-1.5 font-display text-4xl font-bold leading-tight tracking-tight text-vice-cream drop-shadow-[0_4px_16px_rgba(24,7,46,0.7)] sm:text-5xl lg:text-6xl">
              {displayTitle}
            </h1>

            {summary?.description && (
              <p className="mt-2 max-w-2xl text-base font-medium text-vice-cream/90 drop-shadow-sm sm:text-lg">
                {summary.description}
              </p>
            )}
          </div>

          {summary?.thumbnail && (
            <div className="shrink-0 self-start rounded-2xl border-2 border-vice-cream/25 bg-vice-navy/65 p-2 shadow-card backdrop-blur-md md:self-center">
              <Image
                src={summary.thumbnail.source}
                alt={displayTitle}
                width={summary.thumbnail.width}
                height={summary.thumbnail.height}
                priority
                unoptimized
                className="max-h-40 w-auto max-w-[260px] rounded-xl object-contain"
              />
            </div>
          )}
        </div>
      </header>

      {/* Main Content Grid — Wikipedia 2-column layout (Contents + Article) */}
      <div className="mx-auto max-w-[1520px] px-4 py-8 sm:px-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Left Rail: Sticky Mini-Map TOC */}
        <div className="min-w-0 lg:sticky lg:top-20">
          <ArticleToc items={cleaned.toc} />
        </div>

        {/* Main Article Card */}
        <div className="min-w-0">
          <div className="vice-card rounded-2xl bg-vice-cream p-5 text-vice-ink sm:p-8 lg:p-10">
            {isDisambiguation && (
              <div className="mb-6 rounded-xl border-2 border-vice-navy bg-vice-cream-muted p-4">
                <p className="font-display text-lg tracking-wider text-vice-purple uppercase">
                  Did you mean one of these?
                </p>
                <p className="mt-1 text-sm text-vice-ink-muted">
                  This title refers to multiple topics on Wikipedia. Select a
                  specific entry below.
                </p>
              </div>
            )}

            {/* Infobox Stats Card — stacked on mobile, floated right inside article on md+ just like Wikipedia */}
            {cleaned.infoboxHtml && (
              <aside
                aria-label="Article quick stats"
                className="mb-6 overflow-hidden rounded-2xl border-2 border-vice-navy bg-vice-cream-muted shadow-hard md:float-right md:mb-5 md:ml-7 md:w-72 lg:w-80"
              >
                <div className="flex items-center justify-between border-b-2 border-vice-navy bg-sunset-gradient px-4 py-2 font-display text-base tracking-wider text-vice-cream uppercase">
                  <span>Quick Stats</span>
                  <span className="text-[11px] font-sans font-bold tracking-normal opacity-90">
                    Dossier
                  </span>
                </div>
                <WikiLinkWrapper className="wiki-infobox overflow-x-auto p-3">
                  <div dangerouslySetInnerHTML={{ __html: cleaned.infoboxHtml }} />
                </WikiLinkWrapper>
              </aside>
            )}

            <ArticleBody
              leadHtml={cleaned.leadHtml}
              sections={cleaned.sections}
            />

            {/* Attribution Footer */}
            <footer className="mt-12 clear-both border-t-2 border-vice-navy/20 pt-6 text-xs leading-relaxed text-vice-ink-muted">
              <p className="font-semibold text-vice-navy">
                Content from Wikipedia, licensed CC BY-SA 4.0.
              </p>
              <div className="mt-2 flex flex-wrap gap-4">
                <a
                  href={article.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-vice-purple underline decoration-vice-pink underline-offset-2 hover:text-vice-pink"
                >
                  View original on Wikipedia &rarr;
                </a>
                <a
                  href={historyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-vice-purple underline decoration-vice-pink underline-offset-2 hover:text-vice-pink"
                >
                  Article Revision History &rarr;
                </a>
              </div>
              {cleaned.imageCredits.length > 0 && (
                <p className="mt-3">
                  Media credits:{" "}
                  {cleaned.imageCredits.slice(0, 5).map((credit, idx) => (
                    <span key={`${credit.fileUrl}-${idx}`}>
                      {idx > 0 ? ", " : ""}
                      <a
                        href={credit.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-vice-pink"
                      >
                        {credit.alt.slice(0, 40)}
                      </a>
                    </span>
                  ))}
                </p>
              )}
            </footer>
          </div>
        </div>
      </div>
    </article>
  );
}

function ArticleSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div className="h-44 animate-pulse rounded-2xl border-2 border-vice-border bg-vice-navy-elevated" />
      <div className="h-96 animate-pulse rounded-2xl border-2 border-vice-border bg-vice-navy-elevated" />
    </div>
  );
}

export default function WikiArticlePage({
  params,
}: PageProps<"/wiki/[title]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}
