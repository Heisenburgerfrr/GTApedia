import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { allGtaHubTitles } from "@/data/gta-hub";
import {
  getArticleHtml,
  getSummary,
  getWikiHref,
  searchWiki,
} from "@/lib/wiki";
import { cleanArticleHtml } from "@/lib/wiki-cleaner";
import { ArticleToc } from "@/components/ArticleToc";
import { ArticleBody } from "@/components/ArticleBody";
import { ArticleSkeleton } from "@/components/ArticleSkeleton";
import { ClientArticleReader } from "@/components/ClientArticleReader";

const HUB_TITLE_SET = new Set(
  allGtaHubTitles.map((t) => t.trim().replace(/\s+/g, " ").toLowerCase())
);

function isHubTitle(title: string): boolean {
  return HUB_TITLE_SET.has(title.trim().replace(/_/g, " ").replace(/\s+/g, " ").toLowerCase());
}

/**
 * Pre-renders all 52 GTA Hub articles at build time for instant CDN delivery
 * and full Google indexing with zero runtime Vercel CPU.
 */
export function generateStaticParams() {
  return allGtaHubTitles
    .filter((title) => !title.includes(":"))
    .map((title) => ({
      title: title.replace(/\s+/g, "_"),
    }));
}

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

  // Only fetch server-side metadata for pre-rendered GTA Hub pages;
  // non-hub pages load metadata & content directly in the browser (0 server CPU).
  if (!isHubTitle(decodedTitle)) {
    return {
      title: decodedTitle,
      description: `Read ${decodedTitle} on ${siteConfig.name} — ${siteConfig.tagline}`,
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const res = await getSummary(decodedTitle);

  if (!res.ok) {
    return {
      title: decodedTitle,
      description: `Read ${decodedTitle} on ${siteConfig.name}.`,
    };
  }

  const summary = res.data;
  const canonicalPath = getWikiHref(summary.title);
  const metaDescription =
    summary.description ??
    (summary.extract ? summary.extract.slice(0, 160) : siteConfig.description);
  const ogImages = summary.thumbnail
    ? [{ url: summary.thumbnail.source, alt: summary.title }]
    : [{ url: "/brand/hero-banner.png", alt: summary.title }];

  return {
    title: summary.title,
    description: metaDescription,
    keywords: [summary.title, siteConfig.name, "Wikipedia", "GTApedia"],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      siteName: siteConfig.name,
      url: `${siteConfig.url}${canonicalPath}`,
      title: `${summary.title} | ${siteConfig.name}`,
      description: metaDescription,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: `${summary.title} | ${siteConfig.name}`,
      description: metaDescription,
      images: ogImages.map((img) => img.url),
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

async function getCachedArticleBundle(requestedTitle: string) {
  "use cache";
  cacheLife("days");

  const [summaryRes, htmlRes] = await Promise.all([
    getSummary(requestedTitle),
    getArticleHtml(requestedTitle),
  ]);

  if (!htmlRes.ok) {
    return { ok: false as const, error: htmlRes.error };
  }

  const summary = summaryRes.ok ? summaryRes.data : null;
  const article = htmlRes.data;
  const isDisambiguation = summary?.pageType === "disambiguation";
  const cleaned = cleanArticleHtml(article.html, { isDisambiguation });

  return {
    ok: true as const,
    summary,
    canonicalTitle: article.canonicalTitle,
    canonicalUrl: article.canonicalUrl,
    isDisambiguation,
    cleaned,
  };
}

async function ArticleContent({
  params,
}: {
  params: PageProps<"/wiki/[title]">["params"];
}) {
  const { title: rawTitle } = await params;
  const requestedTitle = decodeParamTitle(rawTitle);

  // Non-hub Wikipedia articles fetch & render directly in the user's browser (0 Vercel CPU)
  if (!isHubTitle(requestedTitle)) {
    return <ClientArticleReader requestedTitle={requestedTitle} />;
  }

  const bundle = await getCachedArticleBundle(requestedTitle);

  if (!bundle.ok) {
    if (bundle.error.code === "NOT_FOUND") {
      return <MissingArticle requestedTitle={requestedTitle} />;
    }
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="vice-card rounded-2xl bg-vice-cream p-8 text-vice-ink">
          <h1 className="font-display text-4xl text-vice-navy uppercase">
            Signal Interrupted
          </h1>
          <p className="mt-3 text-base text-vice-ink-muted">
            {bundle.error.message}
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

  const { summary, canonicalTitle, canonicalUrl, isDisambiguation, cleaned } = bundle;
  const displayTitle = summary?.title ?? canonicalTitle;
  const wasRedirected =
    canonicalTitle.toLowerCase() !== requestedTitle.toLowerCase();
  const historyUrl = `${canonicalUrl}?action=history`;

  return (
    <article>
      {/* Hero Banner */}
      <header className="relative overflow-hidden border-b border-vice-border/60 bg-vice-navy px-4 py-7 sm:px-6 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Image
            src="/brand/hero-bg-4k.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-left md:object-center brightness-[1.22] saturate-[1.12]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-vice-navy/35 via-vice-navy/25 to-vice-navy/70" />
        </div>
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

            <h1 className="mt-1.5 break-words font-display text-3xl font-bold leading-tight tracking-tight text-vice-cream drop-shadow-[0_4px_16px_rgba(24,7,46,0.7)] sm:text-5xl lg:text-6xl">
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
        {/* Left Rail (Desktop) & Top Bar (Mobile): Sticky Mini-Map TOC */}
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

            <ArticleBody
              leadFirstParaHtml={cleaned.leadFirstParaHtml}
              leadRestHtml={cleaned.leadRestHtml}
              sections={cleaned.sections}
              infoboxHtml={cleaned.infoboxHtml}
            />

            {/* Attribution Footer */}
            <footer className="mt-12 clear-both border-t-2 border-vice-navy/20 pt-6 text-xs leading-relaxed text-vice-ink-muted">
              <p className="font-semibold text-vice-navy">
                Content from Wikipedia, licensed CC BY-SA 4.0.
              </p>
              <div className="mt-2 flex flex-wrap gap-4">
                <a
                  href={canonicalUrl}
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

export default function WikiArticlePage({
  params,
}: PageProps<"/wiki/[title]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}
