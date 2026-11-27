"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getWikiHref, type WikiSearchItem } from "@/lib/wiki";

const SAMPLE_TOPICS = [
  "Grand Theft Auto VI",
  "Vice City",
  "Quantum mechanics",
  "Tokyo",
  "Apollo 11",
  "Rockstar Games",
];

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
          className="rounded bg-vice-yellow/60 px-1 font-semibold text-vice-navy"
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

interface RawClientSearchResponse {
  continue?: { sroffset?: number };
  query?: {
    searchinfo?: { totalhits?: number };
    search?: WikiSearchItem[];
  };
}

async function fetchWikipediaSearch(
  query: string,
  offset: number,
  signal?: AbortSignal
) {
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
  const res = await fetch(
    `https://${siteConfig.wikiLang}.wikipedia.org/w/api.php?${params.toString()}`,
    { signal }
  );
  if (!res.ok) {
    throw new Error(`Wikipedia search returned HTTP ${res.status}`);
  }
  const json = (await res.json()) as RawClientSearchResponse;
  return {
    results: json.query?.search ?? [],
    totalHits: json.query?.searchinfo?.totalhits ?? 0,
    nextOffset: json.continue?.sroffset ?? null,
  };
}

/**
 * Client-side Wikipedia full-text search (queries Wikipedia directly via CORS
 * so /search uses 0 Vercel serverless CPU).
 */
export function SearchResultsClient() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();

  const [results, setResults] = useState<WikiSearchItem[]>([]);
  const [totalHits, setTotalHits] = useState(0);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();
    let cancelled = false;

    async function run() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchWikipediaSearch(query, 0, controller.signal);
        if (!cancelled) {
          setResults(data.results);
          setTotalHits(data.totalHits);
          setNextOffset(data.nextOffset);
          document.title = `Search: ${query} | ${siteConfig.name}`;
        }
      } catch (err) {
        if (!cancelled && !controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Search request failed."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [query]);

  async function handleLoadMore() {
    if (nextOffset === null || loadingMore || !query) return;
    setLoadingMore(true);
    setError(null);
    try {
      const data = await fetchWikipediaSearch(query, nextOffset);
      setResults((prev) => [...prev, ...data.results]);
      setNextOffset(data.nextOffset);
    } catch {
      setError("Could not load more results. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  }

  if (!query) {
    return (
      <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
        <h2 className="font-display text-3xl text-vice-navy uppercase">
          Search Any Topic
        </h2>
        <p className="mt-2 text-base text-vice-ink-muted">
          Enter a keyword above to search across all of English Wikipedia, or
          jump into one of these topics:
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {SAMPLE_TOPICS.map((topic) => (
            <Link
              key={topic}
              href={getWikiHref(topic)}
              className="rounded-xl border-2 border-vice-navy bg-vice-cream-muted px-4 py-2 font-display text-base tracking-wide text-vice-navy uppercase transition-colors hover:border-vice-pink hover:bg-vice-pink hover:text-vice-cream"
            >
              {topic}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border-2 border-vice-border bg-vice-navy-elevated"
          />
        ))}
      </div>
    );
  }

  if (error && results.length === 0) {
    return (
      <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
        <p className="font-display text-sm tracking-widest text-vice-pink uppercase">
          Search Error
        </p>
        <h2 className="mt-1 font-display text-3xl text-vice-navy uppercase">
          Could not complete search
        </h2>
        <p className="mt-2 text-base text-vice-ink-muted">{error}</p>
        <Link
          href={`/search?q=${encodeURIComponent(query)}`}
          className="mt-6 inline-block rounded-xl border-2 border-vice-navy bg-sunset-gradient px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-hard"
        >
          Retry Search
        </Link>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
        <p className="font-display text-sm tracking-widest text-vice-purple uppercase">
          0 Matches
        </p>
        <h2 className="mt-1 font-display text-3xl text-vice-navy uppercase">
          No articles found for &ldquo;{query}&rdquo;
        </h2>
        <p className="mt-2 text-base text-vice-ink-muted">
          Check your spelling or try broader keywords.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-xl border-2 border-vice-navy bg-sunset-gradient px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-hard"
          >
            Back to Home
          </Link>
          <a
            href="/random"
            className="rounded-xl border-2 border-vice-navy bg-vice-cream-muted px-5 py-2.5 font-display text-lg tracking-wider text-vice-navy uppercase"
          >
            Try a Random Article
          </a>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-5 text-sm text-vice-cream/75">
        Showing{" "}
        <span className="font-semibold text-vice-yellow">{results.length}</span>{" "}
        of{" "}
        <span className="font-semibold text-vice-yellow">
          {totalHits.toLocaleString()}
        </span>{" "}
        results for &ldquo;{query}&rdquo;
      </p>

      <ul className="space-y-4">
        {results.map((item) => (
          <li key={item.pageid}>
            <Link
              href={getWikiHref(item.title)}
              className="vice-card group block rounded-2xl bg-vice-cream p-5 text-vice-ink transition-all duration-200 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-vice-cyan"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl tracking-wide text-vice-navy uppercase group-hover:text-vice-pink transition-colors">
                  {item.title}
                </h2>
                <span className="text-xs font-semibold text-vice-purple">
                  {item.wordcount.toLocaleString()} words
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-vice-ink-muted">
                {renderSnippet(item.snippet)}&hellip;
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {error && (
        <p className="mt-4 rounded-xl border-2 border-vice-pink bg-vice-navy-elevated px-4 py-3 text-sm text-vice-cream">
          {error}
        </p>
      )}

      {nextOffset !== null && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="rounded-xl border-2 border-vice-cream bg-sunset-gradient px-7 py-3 font-display text-xl tracking-wider text-vice-cream uppercase shadow-hard transition-transform hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
          >
            {loadingMore ? "Loading..." : "Load More Results"}
          </button>
        </div>
      )}
    </div>
  );
}
