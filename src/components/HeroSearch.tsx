"use client";

import { SearchAutocomplete } from "@/components/SearchAutocomplete";

export function HeroSearch() {
  return (
    <div className="mx-auto mt-8 w-full max-w-2xl">
      <SearchAutocomplete
        inputId="hero-search-input"
        variant="hero"
        placeholder="Search any Wikipedia article — GTA VI, Tokyo, One Piece..."
      />
    </div>
  );
}
