"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { getWikiHref, type WikiSearchItem } from "@/lib/wiki";

interface SearchResultsClientProps {
  query: string;
  initialResults: WikiSearchItem[];
  initialNextOffset: number | null;
  totalHits: number;
}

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

export function SearchResultsClient({
  query,
  initialResults,
  initialNextOffset,
  totalHits,
}: SearchResultsClientProps) {
  const [results, setResults] = useState<WikiSearchItem[]>(initialResults);
  const [nextOffset, setNextOffset] = useState<number | null>(initialNextOffset);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  async function handleLoadMore() {
    if (nextOffset === null || loadingMore) return;
    setLoadingMore(true);
    setLoadError(null);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(query)}&offset=${nextOffset}`
      );
      if (!res.ok) {
        setLoadError("Could not load more results. Please try again.");
        return;
      }
      const data = (await res.json()) as {
        results: WikiSearchItem[];
        nextOffset: number | null;
      };
      setResults((prev) => [...prev, ...data.results]);
      setNextOffset(data.nextOffset);
    } catch {
      setLoadError("Network error while loading more results.");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div>
      <p className="mb-5 text-sm text-vice-cream/75">
        Showing <span className="font-semibold text-vice-yellow">{results.length}</span>{" "}
        of <span className="font-semibold text-vice-yellow">{totalHits.toLocaleString()}</span>{" "}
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

      {loadError && (
        <p className="mt-4 rounded-xl border-2 border-vice-pink bg-vice-navy-elevated px-4 py-3 text-sm text-vice-cream">
          {loadError}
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
