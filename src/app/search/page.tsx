import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { socialMetadata } from "@/lib/social-metadata";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";
import { SearchResultsClient } from "@/components/SearchResultsClient";
import { SearchResultsSkeleton } from "@/components/SearchResultsSkeleton";

const description = "Find articles across English Wikipedia, from GTA VI to any topic you’re curious about.";

export const metadata: Metadata = {
  title: "Search Wikipedia",
  description,
  ...socialMetadata(`Search Wikipedia | ${siteConfig.name}`, description, "/search"),
  robots: {
    index: false,
    follow: true,
  },
};

/** Renders full-text Wikipedia search in GTApedia’s editorial layout. */
export default function SearchPage() {
  return (
    <div>
      <section aria-labelledby="search-heading" className="relative z-10 isolate border-b border-vice-lavender/12 bg-vice-navy-top">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="home-hero-art absolute inset-y-0 right-0 w-full bg-[url('/brand/hero-bg.webp')] bg-cover bg-[center_62%] opacity-40 md:w-3/4 md:opacity-65" />
          <div className="home-hero-shade absolute inset-0" />
        </div>
        <div className="editorial-section homepage-editorial relative grid items-end gap-5 py-10 sm:gap-7 sm:py-14 md:grid-cols-2">
          <h1 id="search-heading" className="font-display text-[clamp(2.55rem,6vw,5.25rem)] leading-none font-bold tracking-tight text-vice-lavender uppercase">
            Search <span className="block text-vice-pink">Wikipedia</span>
          </h1>
          <SearchAutocomplete
            inputId="search-page-query"
            variant="hero"
            placeholder="Search Wikipedia articles"
            className="min-w-0"
          />
        </div>
      </section>

      <section aria-label="Search results" className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
        <Suspense fallback={<SearchResultsSkeleton />}>
          <SearchResultsClient />
        </Suspense>
      </section>
    </div>
  );
}
