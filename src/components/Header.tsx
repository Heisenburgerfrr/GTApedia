"use client";

import { useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/Logo";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-vice-border bg-vice-navy/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo size="sm" />

        {/* Desktop live autocomplete search */}
        <SearchAutocomplete
          inputId="header-search"
          className="hidden flex-1 max-w-md md:block"
        />

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {siteConfig.navLinks.map((link) =>
            link.href === "/random" ? (
              <a
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-1.5 font-menu text-sm font-semibold tracking-wider text-vice-cream/90 uppercase transition-colors hover:bg-vice-navy-elevated hover:text-vice-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-1.5 font-menu text-sm font-semibold tracking-wider text-vice-cream/90 uppercase transition-colors hover:bg-vice-navy-elevated hover:text-vice-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan"
              >
                {link.label}
              </Link>
            )
          )}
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
          <SearchAutocomplete
            inputId="mobile-search"
            placeholder="Search Wikipedia..."
            onNavigate={() => setMenuOpen(false)}
            className="mb-4"
          />

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {siteConfig.navLinks.map((link) =>
              link.href === "/random" ? (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2 font-display text-xl tracking-wider text-vice-cream uppercase hover:bg-vice-navy-elevated hover:text-vice-orange focus-visible:outline-2 focus-visible:outline-vice-cyan"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2 font-display text-xl tracking-wider text-vice-cream uppercase hover:bg-vice-navy-elevated hover:text-vice-orange focus-visible:outline-2 focus-visible:outline-vice-cyan"
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
