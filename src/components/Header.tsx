"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/Logo";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b-2 border-vice-border bg-vice-navy/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo size="sm" />

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          role="search"
          aria-label="Search Wikipedia"
          className="hidden flex-1 max-w-md md:flex"
        >
          <label htmlFor="header-search" className="sr-only">
            Search any Wikipedia article
          </label>
          <div className="flex w-full overflow-hidden rounded-lg border-2 border-vice-border bg-vice-navy-elevated focus-within:border-vice-pink focus-within:shadow-neon-pink transition-shadow">
            <input
              id="header-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any Wikipedia article..."
              className="w-full bg-transparent px-3.5 py-1.5 text-sm text-vice-cream placeholder:text-vice-cream/55 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-sunset-gradient px-4 py-1.5 font-display text-base tracking-wider text-vice-cream uppercase hover:brightness-110 focus-visible:outline-2 focus-visible:outline-vice-cyan cursor-pointer"
            >
              Go
            </button>
          </div>
        </form>

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-1.5 font-menu text-sm font-semibold tracking-wider text-vice-cream/90 uppercase transition-colors hover:bg-vice-navy-elevated hover:text-vice-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex items-center justify-center rounded-md border-2 border-vice-border bg-vice-navy-elevated px-3 py-1.5 font-display text-base tracking-wider text-vice-cream uppercase hover:border-vice-pink focus-visible:outline-2 focus-visible:outline-vice-cyan md:hidden cursor-pointer"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t-2 border-vice-border bg-vice-navy px-4 py-4 md:hidden"
        >
          <form
            onSubmit={handleSearch}
            role="search"
            aria-label="Search Wikipedia mobile"
            className="mb-4 flex overflow-hidden rounded-lg border-2 border-vice-border bg-vice-navy-elevated focus-within:border-vice-pink"
          >
            <label htmlFor="mobile-search" className="sr-only">
              Search any Wikipedia article
            </label>
            <input
              id="mobile-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Wikipedia..."
              className="w-full bg-transparent px-3 py-2 text-sm text-vice-cream placeholder:text-vice-cream/55 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-sunset-gradient px-4 py-2 font-display text-base tracking-wider text-vice-cream uppercase"
            >
              Go
            </button>
          </form>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 font-display text-xl tracking-wider text-vice-cream uppercase hover:bg-vice-navy-elevated hover:text-vice-orange focus-visible:outline-2 focus-visible:outline-vice-cyan"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
