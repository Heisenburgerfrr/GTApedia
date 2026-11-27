"use client";

import { SearchAutocomplete } from "@/components/SearchAutocomplete";

/** Renders the primary homepage search field. */
export function HeroSearch() {
  return (
    <div className="mt-8 w-full max-w-xl">
      <SearchAutocomplete
        inputId="hero-search-input"
        variant="hero"
        placeholder="Search Wikipedia articles"
      />
    </div>
  );
}
