import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { HeroSearch } from "@/components/HeroSearch";
import { SearchResultsClient } from "@/components/SearchResultsClient";

export const metadata: Metadata = {
  title: "Search Wikipedia",
  description: `Search all of Wikipedia on ${siteConfig.name}.`,
  robots: {
    index: false,
    follow: true,
  },
};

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

export default function SearchPage() {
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
        <SearchResultsClient />
      </Suspense>
    </section>
  );
}
