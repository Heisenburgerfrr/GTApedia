"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getWikiHref, type WikiSearchItem } from "@/lib/wiki";
import { SearchResultsSkeleton } from "@/components/SearchResultsSkeleton";

const SAMPLE_TOPICS = [
  "Grand Theft Auto VI",
  "Vice City",
  "Quantum mechanics",
  "Tokyo",
  "Apollo 11",
  "Rockstar Games",
];

const panelClass = "editorial-card rounded-2xl border border-vice-lavender/12 px-5 py-7 sm:px-8 sm:py-9";
const primaryAction = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-vice-pink px-5 text-sm font-semibold text-vice-navy transition-colors hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink disabled:cursor-wait disabled:opacity-60";

/**
 * Safely renders Wikipedia search snippets, highlighting <span class="searchmatch">
 * tokens without injecting raw HTML.
 */
function renderSnippet(rawSnippet: string): ReactNode[] {
  const parts = rawSnippet.split(/(<span class="searchmatch">|<\/span>)/g);
  const nodes: ReactNode[] = [];
  let inMatch = false;

  parts.forEach((part, idx) => {
    if (part === '<span class="searchmatch">') {
      inMatch = true;
      return;
    }
    if (part === "</span>") {
      inMatch = false;
      return;
    }
    const clean = part.replace(/<[^>]+>/g, "");
    if (!clean) return;

    if (inMatch) {
      nodes.push(
        <mark
          key={idx}
          className="rounded-sm bg-vice-pink/12 text-vice-pink"
        >
          {clean}
        </mark>
      );
    } else {
      nodes.push(<span key={idx}>{clean}</span>);
    }
  });

  return nodes;
}

interface SearchContinuation {
  sroffset: number;
  continue?: string;
}

interface RawClientSearchResponse {
  continue?: Partial<SearchContinuation>;
  error?: { code: string };
  query?: {
    searchinfo?: { totalhits?: number };
    search?: WikiSearchItem[];
  };
}

function uniqueResults(results: WikiSearchItem[]) {
  const seen = new Set<number>();
  return results.filter(({ pageid }) => {
    if (seen.has(pageid)) return false;
    seen.add(pageid);
    return true;
  });
}

async function fetchWikipediaSearch(
  query: string,
  continuation: SearchContinuation | null,
  signal: AbortSignal
) {
  const offset = continuation?.sroffset ?? 0;
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: query,
    srlimit: "20",
    sroffset: String(offset),
    srprop: "snippet|wordcount|timestamp",
    format: "json",
    origin: "*",
    utf8: "1",
  });
  if (continuation?.continue) params.set("continue", continuation.continue);

  const res = await fetch(
    `https://${siteConfig.wikiLang}.wikipedia.org/w/api.php?${params.toString()}`,
    { signal }
  );
  if (!res.ok) {
    throw new Error(`Wikipedia search returned HTTP ${res.status}`);
  }
  const json = (await res.json()) as RawClientSearchResponse;
  if (json.error) throw new Error(`Wikipedia search returned ${json.error.code}`);
  const nextOffset = json.continue?.sroffset;
  return {
    results: uniqueResults(json.query?.search ?? []),
    totalHits: json.query?.searchinfo?.totalhits ?? 0,
    continuation: typeof nextOffset === "number" && nextOffset > offset
      ? { sroffset: nextOffset, continue: json.continue?.continue }
      : null,
  };
}

/**
 * Client-side Wikipedia full-text search (queries Wikipedia directly via CORS
 * so /search uses 0 Vercel serverless CPU).
 */
export function SearchResultsClient() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();

  if (!query) {
    return (
      <div className={panelClass}>
        <h2 className="editorial-article-title">Topics to explore</h2>
        <ul className="mt-4 flex flex-wrap gap-2.5">
          {SAMPLE_TOPICS.map((topic) => (
            <li key={topic}>
              <Link href={getWikiHref(topic)} className="inline-flex min-h-11 items-center rounded-full border border-vice-lavender/20 px-4 text-sm font-medium text-vice-lavender transition-colors hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
                {topic}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return <QueryResults key={query} query={query} />;
}

function QueryResults({ query }: { query: string }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchWikipediaSearch>> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;

    async function run() {
      try {
        const results = await fetchWikipediaSearch(query, null, signal);
        if (!signal.aborted) {
          setData(results);
          document.title = `Search: ${query} | ${siteConfig.name}`;
        }
      } catch {
        if (!signal.aborted) setError("Check your connection and try again.");
      }
    }

    void run();
    return () => controller.abort();
  }, [query, attempt]);

  async function handleLoadMore() {
    const signal = request.current?.signal;
    if (!data?.continuation || loadingMore || !signal || signal.aborted) return;
    setLoadingMore(true);
    setError(null);
    try {
      const more = await fetchWikipediaSearch(query, data.continuation, signal);
      if (!signal.aborted) {
        setData({ ...data, results: uniqueResults([...data.results, ...more.results]), continuation: more.continuation });
      }
    } catch {
      if (!signal.aborted) setError("Could not load more results. Please try again.");
    } finally {
      if (!signal.aborted) setLoadingMore(false);
    }
  }

  if (!data && !error) return <SearchResultsSkeleton />;

  if (!data) {
    return (
      <div className={panelClass}>
        <div role="alert">
          <h2 className="editorial-article-title">Could not complete the search</h2>
          <p className="mt-2 text-vice-lavender-muted">{error}</p>
        </div>
        <button type="button" className={`mt-5 ${primaryAction}`} onClick={() => {
          setError(null);
          setAttempt((previous) => previous + 1);
        }}>
          Try again
        </button>
      </div>
    );
  }

  const { results, totalHits, continuation } = data;
  if (results.length === 0) {
    return (
      <div className={panelClass}>
        <h2 className="editorial-article-title [overflow-wrap:anywhere]">
          No articles found for &ldquo;{query}&rdquo;
        </h2>
        <p className="mt-2 text-vice-lavender-muted">
          Check your spelling or try broader keywords.
        </p>
        <a href="/random" className={`mt-5 ${primaryAction}`}>Random article</a>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:mb-5">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-vice-lavender [overflow-wrap:anywhere] sm:text-xl">
          Results for <span className="text-vice-pink">&ldquo;{query}&rdquo;</span>
        </h2>
        <p role="status" className="text-sm text-vice-lavender-muted tabular-nums">
          Showing {results.length.toLocaleString()} of {totalHits.toLocaleString()}
        </p>
      </div>

      <ul className="editorial-card divide-y divide-vice-lavender/12 overflow-hidden rounded-2xl border border-vice-lavender/12">
        {results.map((item) => (
          <li key={item.pageid}>
            <Link
              href={getWikiHref(item.title)}
              prefetch={false}
              className="group block px-5 py-4 transition-colors hover:bg-vice-lavender/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vice-pink sm:px-7 sm:py-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="editorial-article-title min-w-0 [overflow-wrap:anywhere] group-hover:text-vice-pink">
                  {item.title}
                </h3>
                <span className="text-xs text-vice-lavender-muted tabular-nums">
                  {item.wordcount.toLocaleString()} words
                </span>
              </div>
              <p className="mt-2 max-w-[76ch] text-sm leading-relaxed text-vice-lavender-muted [overflow-wrap:anywhere] sm:text-base">
                {renderSnippet(item.snippet)}&hellip;
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-vice-pink/35 bg-vice-pink/8 px-4 py-3 text-sm text-vice-lavender">
          {error}
        </p>
      )}

      {continuation && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className={primaryAction}
          >
            {loadingMore ? "Loading more…" : "Load more results"}
          </button>
        </div>
      )}
    </div>
  );
}
