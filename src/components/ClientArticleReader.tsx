"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getWikiHref, type WikiSearchItem, type WikiSummary } from "@/lib/wiki";
import { cleanArticleHtml, type CleanedArticle } from "@/lib/wiki-cleaner";
import { ArticleToc } from "@/components/ArticleToc";
import { ArticleBody } from "@/components/ArticleBody";
import { ArticleSkeleton } from "@/components/ArticleSkeleton";

interface LoadedArticleState {
  status: "loaded";
  summary: WikiSummary | null;
  canonicalTitle: string;
  canonicalUrl: string;
  isDisambiguation: boolean;
  wasRedirected: boolean;
  cleaned: CleanedArticle;
}

interface MissingArticleState {
  status: "missing";
  requestedTitle: string;
  suggestions: WikiSearchItem[];
}

interface ErrorArticleState {
  status: "error";
  message: string;
}

type ReaderState =
  | { status: "loading" }
  | LoadedArticleState
  | MissingArticleState
  | ErrorArticleState;

const clientArticleCache = new Map<string, LoadedArticleState>();

function encodeTitle(title: string): string {
  return encodeURIComponent(title.trim().replace(/\s+/g, "_"));
}

export function ClientArticleReader({
  requestedTitle,
}: {
  requestedTitle: string;
}) {
  const cacheKey = requestedTitle.toLowerCase();
  const [state, setState] = useState<ReaderState>(() => {
    const cached = clientArticleCache.get(cacheKey);
    return cached ?? { status: "loading" };
  });

  useEffect(() => {
    if (clientArticleCache.has(cacheKey)) {
      const cached = clientArticleCache.get(cacheKey)!;
      document.title = `${cached.summary?.title ?? cached.canonicalTitle} | ${siteConfig.name}`;
      return;
    }

    const controller = new AbortController();
    const encoded = encodeTitle(requestedTitle);
    const restBase = `https://${siteConfig.wikiLang}.wikipedia.org/api/rest_v1`;

    async function loadFromWikipedia() {
      try {
        const [summaryRes, htmlRes] = await Promise.all([
          fetch(`${restBase}/page/summary/${encoded}`, {
            signal: controller.signal,
          }),
          fetch(`${restBase}/page/html/${encoded}`, {
            signal: controller.signal,
            redirect: "follow",
          }),
        ]);

        if (!htmlRes.ok) {
          if (htmlRes.status === 404) {
            const params = new URLSearchParams({
              action: "query",
              list: "search",
              srsearch: requestedTitle,
              srlimit: "6",
              format: "json",
              origin: "*",
              utf8: "1",
            });
            let suggestions: WikiSearchItem[] = [];
            try {
              const sRes = await fetch(
                `https://${siteConfig.wikiLang}.wikipedia.org/w/api.php?${params.toString()}`,
                { signal: controller.signal }
              );
              if (sRes.ok) {
                const sJson = (await sRes.json()) as {
                  query?: { search?: WikiSearchItem[] };
                };
                suggestions = sJson.query?.search ?? [];
              }
            } catch {
              // Ignore suggestion failure
            }
            if (!controller.signal.aborted) {
              setState({ status: "missing", requestedTitle, suggestions });
            }
            return;
          }
          if (!controller.signal.aborted) {
            setState({
              status: "error",
              message: `Wikipedia returned HTTP ${htmlRes.status}. Please try again shortly.`,
            });
          }
          return;
        }

        const rawHtml = await htmlRes.text();
        let summary: WikiSummary | null = null;

        if (summaryRes.ok) {
          const rawSum = (await summaryRes.json()) as {
            type?: string;
            title?: string;
            displaytitle?: string;
            description?: string;
            extract?: string;
            thumbnail?: WikiSummary["thumbnail"];
            originalimage?: WikiSummary["originalImage"];
            content_urls?: { desktop?: { page?: string } };
          };
          const cleanTitle = (rawSum.title ?? requestedTitle).replace(/_/g, " ");
          summary = {
            title: cleanTitle,
            displayTitle: (rawSum.displaytitle ?? cleanTitle).replace(/_/g, " "),
            description: rawSum.description ?? null,
            extract: rawSum.extract ?? "",
            thumbnail: rawSum.thumbnail ?? null,
            originalImage: rawSum.originalimage ?? null,
            canonicalUrl:
              rawSum.content_urls?.desktop?.page ??
              `https://${siteConfig.wikiLang}.wikipedia.org/wiki/${encoded}`,
            pageType:
              rawSum.type === "disambiguation"
                ? "disambiguation"
                : rawSum.type === "standard"
                  ? "standard"
                  : "other",
          };
        }

        const canonicalMatch = rawHtml.match(
          /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i
        );
        const canonicalUrl =
          canonicalMatch?.[1] ??
          `https://${siteConfig.wikiLang}.wikipedia.org/wiki/${encoded}`;

        let canonicalTitle = requestedTitle;
        try {
          const parsed = new URL(canonicalUrl);
          if (parsed.pathname.startsWith("/wiki/")) {
            canonicalTitle = decodeURIComponent(
              parsed.pathname.slice(6)
            ).replace(/_/g, " ");
          }
        } catch {
          // Keep requestedTitle
        }

        const isDisambiguation = summary?.pageType === "disambiguation";
        const cleaned = cleanArticleHtml(rawHtml, { isDisambiguation });

        const loaded: LoadedArticleState = {
          status: "loaded",
          summary,
          canonicalTitle,
          canonicalUrl,
          isDisambiguation,
          wasRedirected:
            canonicalTitle.toLowerCase() !== requestedTitle.toLowerCase(),
          cleaned,
        };

        clientArticleCache.set(cacheKey, loaded);
        if (!controller.signal.aborted) {
          document.title = `${summary?.title ?? canonicalTitle} | ${siteConfig.name}`;
          setState(loaded);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message:
              err instanceof Error
                ? err.message
                : "Failed to load article from Wikipedia.",
          });
        }
      }
    }

    loadFromWikipedia();
    return () => controller.abort();
  }, [cacheKey, requestedTitle]);

  if (state.status === "loading") {
    return <ArticleSkeleton />;
  }

  if (state.status === "missing") {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
          <p className="font-display text-sm tracking-widest text-vice-pink uppercase">
            404 &bull; Intel Not Found
          </p>
          <h1 className="mt-1 font-display text-4xl tracking-wide text-vice-navy uppercase sm:text-5xl">
            &ldquo;{state.requestedTitle}&rdquo; is not on Wikipedia
          </h1>
          <p className="mt-3 text-base leading-relaxed text-vice-ink-muted">
            No Wikipedia article matched that exact title. Try one of these
            related articles or search for another topic.
          </p>

          {state.suggestions.length > 0 && (
            <div className="mt-6">
              <h2 className="font-display text-xl tracking-wider text-vice-purple uppercase">
                Did you mean?
              </h2>
              <ul className="mt-3 space-y-2">
                {state.suggestions.map((item) => (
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
              href={`/search?q=${encodeURIComponent(state.requestedTitle)}`}
              className="rounded-xl border-2 border-vice-navy bg-vice-cream px-5 py-2.5 font-display text-lg tracking-wider text-vice-navy uppercase hover:bg-vice-cream-muted"
            >
              Search &ldquo;{state.requestedTitle}&rdquo;
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="vice-card rounded-2xl bg-vice-cream p-8 text-vice-ink">
          <h1 className="font-display text-4xl text-vice-navy uppercase">
            Signal Interrupted
          </h1>
          <p className="mt-3 text-base text-vice-ink-muted">{state.message}</p>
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

  const {
    summary,
    canonicalTitle,
    canonicalUrl,
    isDisambiguation,
    wasRedirected,
    cleaned,
  } = state;
  const displayTitle = summary?.title ?? canonicalTitle;
  const historyUrl = `${canonicalUrl}?action=history`;

  return (
    <article>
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

      <div className="mx-auto max-w-[1520px] px-4 py-8 sm:px-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="min-w-0 lg:sticky lg:top-20">
          <ArticleToc items={cleaned.toc} />
        </div>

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
