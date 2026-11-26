"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function HeroSearch() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search all of Wikipedia"
      className="mx-auto mt-8 w-full max-w-2xl"
    >
      <label htmlFor="hero-search-input" className="sr-only">
        Search any Wikipedia article
      </label>
      <div className="flex flex-col gap-2 rounded-2xl border-2 border-vice-cream/25 bg-vice-navy/90 p-2 shadow-card backdrop-blur-md sm:flex-row sm:items-center focus-within:border-vice-pink focus-within:shadow-neon-pink transition-all">
        <input
          id="hero-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any Wikipedia article — GTA VI, Tokyo, Quantum mechanics..."
          className="w-full bg-transparent px-4 py-3 text-base text-vice-cream placeholder:text-vice-cream/60 focus:outline-none sm:text-lg"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-sunset-gradient px-7 py-3 font-display text-2xl tracking-wider text-vice-cream uppercase shadow-neon-pink transition-transform hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan cursor-pointer"
        >
          Search
        </button>
      </div>
    </form>
  );
}
