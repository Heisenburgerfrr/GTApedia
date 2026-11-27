"use client";

import { useEffect, useState, type MouseEvent } from "react";
import type { TocItem } from "@/lib/wiki-cleaner";

interface ArticleTocProps {
  items: TocItem[];
}

function reopenCurrentSection(event: MouseEvent<HTMLAnchorElement>) {
  if (event.currentTarget.hash === window.location.hash) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
}

/**
 * GTA 6 Mini-Map style table of contents that sticks while scrolling on desktop
 * and renders as a collapsible bar at the top on mobile/tablet.
 */
export function ArticleToc({ items }: ArticleTocProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-90px 0px -70% 0px",
        threshold: 0,
      }
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <>
      {/* Mobile collapsible mini-map */}
      <details className="mb-6 overflow-hidden rounded-2xl border-2 border-vice-purple bg-vice-navy-elevated/90 shadow-card lg:hidden">
        <summary className="flex cursor-pointer items-center justify-between bg-sunset-gradient px-4 py-2.5 font-display text-lg tracking-wider text-vice-navy uppercase">
          <span>Mini-Map &bull; {items.length} Sections</span>
          <span className="text-xs font-sans font-bold tracking-normal">Tap to open</span>
        </summary>
        <nav aria-label="Table of contents mobile" className="max-h-72 overflow-y-auto p-3">
          <ul className="space-y-1 text-sm">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
                  <a
                    href={`#${encodeURIComponent(item.id)}`}
                    onClick={reopenCurrentSection}
                    aria-current={isActive ? "location" : undefined}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 transition-colors ${
                      isActive
                        ? "bg-vice-pink/25 font-semibold text-vice-cream"
                        : "text-vice-cream/80 hover:bg-vice-purple/30 hover:text-vice-yellow"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isActive ? "bg-vice-pink" : "bg-vice-cream/35"
                      }`}
                    />
                    <span className="truncate">{item.text}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </details>

      {/* Desktop sticky GTA 6 Mini-Map */}
      <aside
        aria-label="Table of contents"
        className="hidden lg:block overflow-hidden rounded-2xl border-2 border-vice-purple/80 bg-vice-navy/95 shadow-card backdrop-blur-md"
      >
        <div className="flex items-center justify-between bg-sunset-gradient px-4 py-2.5">
          <span className="font-display text-lg tracking-wider text-vice-navy uppercase">
            Mini-Map
          </span>
          <span className="rounded-md bg-vice-navy/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-vice-yellow">
            {items.length}
          </span>
        </div>

        <nav
          aria-label="Article sections"
          className="vice-scrollbar max-h-[calc(100vh-10rem)] overflow-y-auto p-2.5"
        >
          <ul className="space-y-0.5 border-l-2 border-vice-purple/50 pl-2">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
                  <a
                    href={`#${encodeURIComponent(item.id)}`}
                    onClick={reopenCurrentSection}
                    aria-current={isActive ? "location" : undefined}
                    className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 leading-snug transition-all focus-visible:outline-2 focus-visible:outline-vice-cyan ${
                      item.level === 2 ? "text-sm font-medium" : "text-[13px]"
                    } ${
                      isActive
                        ? "border-l-2 border-vice-pink bg-vice-pink/20 font-semibold text-vice-lavender"
                        : "text-vice-cream/75 hover:bg-vice-purple/30 hover:text-vice-yellow"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full transition-transform ${
                        isActive
                        ? "scale-125 bg-vice-pink"
                          : "bg-vice-cream/30 group-hover:bg-vice-yellow"
                      }`}
                    />
                    <span className="line-clamp-2">{item.text}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
