import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getWikiHref, searchWiki } from "@/lib/wiki";
import { HeroSearch } from "@/components/HeroSearch";
import { SearchResultsClient } from "@/components/SearchResultsClient";

export async function generateMetadata({
  searchParams,
}: PageProps<"/search">): Promise<Metadata> {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  return {
    title: query ? `Search: ${query}` : "Search Wikipedia",
    description: query
      ? `Wikipedia search results for "${query}" on ${siteConfig.name}.`
      : `Search all of Wikipedia on ${siteConfig.name}.`,
    robots: {
      index: false,
      follow: true,
    },
  };
}

const SAMPLE_TOPICS = [
  "Grand Theft Auto VI",
  "Vice City",
  "Quantum mechanics",
  "Tokyo",
  "Apollo 11",
  "Rockstar Games",
];

async function SearchContent({
  searchParams,
}: {
  searchParams: PageProps<"/search">["searchParams"];
}) {
  const resolved = await searchParams;
  const query = typeof resolved.q === "string" ? resolved.q.trim() : "";

  if (!query) {
    return (
      <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
        <h2 className="font-display text-3xl text-vice-navy uppercase">
          Search Any Topic
        </h2>
        <p className="mt-2 text-base text-vice-ink-muted">
          Enter a keyword above to search across all of English Wikipedia, or jump
          into one of these topics:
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

  const res = await searchWiki(query, 20, 0);

  if (!res.ok) {
    return (
      <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
        <p className="font-display text-sm tracking-widest text-vice-pink uppercase">
          Search Error
        </p>
        <h2 className="mt-1 font-display text-3xl text-vice-navy uppercase">
          Could not complete search
        </h2>
        <p className="mt-2 text-base text-vice-ink-muted">{res.error.message}</p>
        <Link
          href={`/search?q=${encodeURIComponent(query)}`}
          className="mt-6 inline-block rounded-xl border-2 border-vice-navy bg-sunset-gradient px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-hard"
        >
          Retry Search
        </Link>
      </div>
    );
  }

  if (res.data.results.length === 0) {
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
          <Link
            href="/random"
            className="rounded-xl border-2 border-vice-navy bg-vice-cream-muted px-5 py-2.5 font-display text-lg tracking-wider text-vice-navy uppercase"
          >
            Try a Random Article
          </Link>
        </div>
      </div>
    );
  }

  return (
    <SearchResultsClient
      key={query}
      query={query}
      initialResults={res.data.results}
      initialNextOffset={res.data.nextOffset}
      totalHits={res.data.totalHits}
    />
  );
}

function SearchSkeleton() {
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

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="font-script text-xl text-vice-yellow">
          Search across all of Wikipedia
        </p>
        <h1 className="mt-1 font-display text-4xl tracking-wider text-vice-cream uppercase sm:text-5xl">
          Search Results
        </h1>
        <HeroSearch />
      </div>

      <Suspense fallback={<SearchSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
