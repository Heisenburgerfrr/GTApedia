"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { type WikiSearchItem, type WikiSummary } from "@/lib/wiki";
import { cleanArticleHtml, type CleanedArticle } from "@/lib/wiki-cleaner";
import { ArticleReaderView } from "@/components/ArticleReaderView";
import { ArticleNotice } from "@/components/ArticleNotice";
import { ArticleSkeleton } from "@/components/ArticleSkeleton";

interface LoadedArticleState {
  status: "loaded";
  summary: WikiSummary | null;
  canonicalTitle: string;
  canonicalUrl: string;
  isDisambiguation: boolean;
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
const MAX_CACHED_ARTICLES = 8;

function encodeTitle(title: string): string {
  return encodeURIComponent(title.trim().replace(/\s+/g, "_"));
}

/** Fetches and cleans live Wikipedia articles in the visitor’s browser. */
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
          cleaned,
        };

        if (!controller.signal.aborted) {
          const oldest = clientArticleCache.keys().next();
          if (clientArticleCache.size >= MAX_CACHED_ARTICLES && !oldest.done) {
            clientArticleCache.delete(oldest.value);
          }
          clientArticleCache.set(cacheKey, loaded);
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
    return <ArticleNotice requestedTitle={state.requestedTitle} suggestions={state.suggestions} />;
  }

  if (state.status === "error") {
    return <ArticleNotice requestedTitle={requestedTitle} error={state.message} />;
  }

  return <ArticleReaderView requestedTitle={requestedTitle} {...state} />;
}
