"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/Logo";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";

interface HeaderNavProps {
  currentPath?: string;
  mobile?: boolean;
  onNavigate?: () => void;
}

function HeaderNav({ currentPath = "", mobile = false, onNavigate }: HeaderNavProps) {
  return (
    <nav
      aria-label={mobile ? "Mobile navigation" : "Main navigation"}
      className={mobile ? "grid gap-1.5 sm:grid-cols-2" : "hidden items-center gap-1.5 lg:flex"}
    >
      {siteConfig.navLinks.map(({ href, label }) => {
        const active = href === currentPath;
        const className = `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-vice-pink ${
          active
            ? "bg-vice-pink/15 text-vice-pink lg:bg-vice-pink lg:text-vice-navy lg:hover:bg-vice-lavender lg:focus-visible:outline-offset-2"
            : "text-vice-lavender hover:bg-vice-lavender/10 hover:text-vice-pink"
        }`;

        return href === "/random" ? (
          <a key={href} href={href} aria-current={active ? "page" : undefined} onClick={onNavigate} className={className}>
            {label}
          </a>
        ) : (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={onNavigate} className={className}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function HeaderNavWithPathname(props: Omit<HeaderNavProps, "currentPath">) {
  return <HeaderNav {...props} currentPath={usePathname()} />;
}

/** Renders site navigation and global search. */
export function Header() {
  const [panel, setPanel] = useState<"search" | "menu" | null>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (panel === "search") document.getElementById("mobile-search")?.focus();
  }, [panel]);

  const closePanel = () => setPanel(null);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-vice-lavender/12 bg-vice-navy-top/95 backdrop-blur-xl"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented || !panel) return;
        const toggle = panel === "search" ? searchToggle : menuToggle;
        closePanel();
        toggle.current?.focus();
      }}
    >
      <div className="editorial-section flex h-[65px] items-center justify-between gap-3 lg:gap-6">
        <Logo size="sm" />
        <SearchAutocomplete inputId="header-search" className="hidden min-w-0 flex-1 max-w-md lg:block" />

        <Suspense fallback={<HeaderNav />}>
          <HeaderNavWithPathname />
        </Suspense>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            ref={searchToggle}
            type="button"
            aria-expanded={panel === "search"}
            aria-controls={panel === "search" ? "mobile-search-panel" : undefined}
            onClick={() => setPanel(panel === "search" ? null : "search")}
            className="min-h-11 cursor-pointer rounded-full border border-vice-lavender/20 px-3.5 text-sm font-semibold text-vice-lavender hover:border-vice-pink focus-visible:outline-2 focus-visible:outline-vice-pink aria-expanded:bg-vice-lavender/10 sm:px-5"
          >
            Search
          </button>
          <button
            ref={menuToggle}
            type="button"
            aria-expanded={panel === "menu"}
            aria-controls={panel === "menu" ? "mobile-menu" : undefined}
            onClick={() => setPanel(panel === "menu" ? null : "menu")}
            className="min-h-11 cursor-pointer rounded-full bg-vice-pink px-3.5 text-sm font-semibold text-vice-navy hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink sm:px-5"
          >
            {panel === "menu" ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {panel && (
        <div
          id={panel === "search" ? "mobile-search-panel" : "mobile-menu"}
          className="search-suggestions max-h-[calc(100dvh-65px)] overflow-y-auto overscroll-contain border-t border-vice-lavender/12 shadow-card lg:hidden"
        >
          <div className="editorial-section py-4">
            {panel === "search" ? (
              <SearchAutocomplete inputId="mobile-search" placeholder="Search Wikipedia articles" variant="panel" onNavigate={closePanel} />
            ) : (
              <Suspense fallback={<HeaderNav mobile onNavigate={closePanel} />}>
                <HeaderNavWithPathname mobile onNavigate={closePanel} />
              </Suspense>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
