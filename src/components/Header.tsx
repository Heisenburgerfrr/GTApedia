"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/Logo";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";

function isLinkActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopNav({ currentPath }: { currentPath: string }) {
  return (
    <nav aria-label="Main navigation" className="hidden items-center gap-1.5 lg:flex">
      {siteConfig.navLinks.map((link) => {
        const active = isLinkActive(link.href, currentPath);
        const className = active
          ? "shrink-0 rounded-full bg-vice-pink/90 px-4 py-1.5 font-menu text-sm font-semibold text-vice-navy shadow-neon-pink transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan"
          : "shrink-0 rounded-full px-4 py-1.5 font-menu text-sm font-medium text-vice-cream/85 transition-colors hover:bg-vice-cream/10 hover:text-vice-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan";

        return link.href === "/random" ? (
          <a key={link.href} href={link.href} className={className}>
            {link.label}
          </a>
        ) : (
          <Link key={link.href} href={link.href} className={className}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavWithPathname() {
  const pathname = usePathname();
  return <DesktopNav currentPath={pathname} />;
}

function MobileNav({
  currentPath,
  onNavigate,
}: {
  currentPath: string;
  onNavigate: () => void;
}) {
  return (
    <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
      {siteConfig.navLinks.map((link) => {
        const active = isLinkActive(link.href, currentPath);
        const className = active
          ? "rounded-xl bg-vice-pink/90 px-4 py-3 font-display text-xl tracking-wider text-vice-navy uppercase"
          : "rounded-xl px-4 py-3 font-display text-xl tracking-wider text-vice-cream uppercase hover:bg-vice-navy-elevated hover:text-vice-orange focus-visible:outline-2 focus-visible:outline-vice-cyan";

        return link.href === "/random" ? (
          <a key={link.href} href={link.href} onClick={onNavigate} className={className}>
            {link.label}
          </a>
        ) : (
          <Link key={link.href} href={link.href} onClick={onNavigate} className={className}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavWithPathname({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return <MobileNav currentPath={pathname} onNavigate={onNavigate} />;
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-b border-vice-border/40 bg-vice-navy-top/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Logo size="sm" variant={scrolled ? "mono" : "color"} />

        {/* Desktop & Tablet live autocomplete search */}
        <SearchAutocomplete
          inputId="header-search"
          className="hidden min-w-0 flex-1 max-w-md md:block"
        />

        {/* Desktop nav — active route highlighted */}
        <Suspense fallback={<DesktopNav currentPath="" />}>
          <DesktopNavWithPathname />
        </Suspense>

        {/* Mobile & Tablet menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-vice-border bg-vice-navy-elevated px-4 py-1.5 font-menu text-sm font-semibold text-vice-cream uppercase hover:border-vice-pink focus-visible:outline-2 focus-visible:outline-vice-cyan lg:hidden cursor-pointer"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile & Tablet drawer */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-vice-border bg-vice-navy px-4 py-4 lg:hidden"
        >
          <SearchAutocomplete
            inputId="mobile-search"
            placeholder="Search Wikipedia..."
            onNavigate={() => setMenuOpen(false)}
            className="mb-4 md:hidden"
          />

          <Suspense
            fallback={
              <MobileNav
                currentPath=""
                onNavigate={() => setMenuOpen(false)}
              />
            }
          >
            <MobileNavWithPathname onNavigate={() => setMenuOpen(false)} />
          </Suspense>
        </div>
      )}
    </header>
  );
}
