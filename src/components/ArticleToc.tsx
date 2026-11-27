"use client";

import { useEffect, useState, type MouseEvent } from "react";
import type { TocItem } from "@/lib/wiki-cleaner";

interface ArticleTocProps {
  items: TocItem[];
}

function jumpToSection(event: MouseEvent<HTMLAnchorElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
  const link = event.currentTarget;
  const disclosure = link.closest("details");
  if (disclosure) {
    disclosure.open = false;
    disclosure.querySelector("summary")?.focus({ preventScroll: true });
  }
  if (link.hash === window.location.hash) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
}

function ContentsLinks({ items, activeId }: ArticleTocProps & { activeId: string }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.id} className={item.level === 3 ? "pl-3" : undefined}>
          <a
            href={`#${encodeURIComponent(item.id)}`}
            onClick={jumpToSection}
            aria-current={activeId === item.id ? "location" : undefined}
            className={`block rounded-lg px-3 py-2 leading-snug [overflow-wrap:anywhere] transition-colors focus-visible:outline-2 focus-visible:outline-vice-pink aria-[current=location]:bg-vice-pink/15 aria-[current=location]:font-semibold aria-[current=location]:text-vice-pink hover:bg-vice-lavender/8 hover:text-vice-lavender ${
              item.level === 3 ? "min-h-9 text-[13px] text-vice-lavender-muted" : "min-h-10 text-sm text-vice-lavender"
            }`}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Shows a sticky Mini-Map on large screens and a collapsible contents list elsewhere. */
export function ArticleToc({ items }: ArticleTocProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, next) => first.boundingClientRect.top - next.boundingClientRect.top)[0];
        if (firstVisible) setActiveId(firstVisible.target.id);
      },
      { rootMargin: "-90px 0px -70% 0px" }
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <>
      <details className="editorial-card group mb-5 rounded-2xl border border-vice-lavender/15 lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-vice-lavender focus-visible:outline-2 focus-visible:outline-vice-pink [&::-webkit-details-marker]:hidden">
          Article contents
          <span aria-hidden="true" className="mr-1 size-2 -translate-y-0.5 rotate-45 border-r border-b text-vice-pink transition-transform group-open:translate-y-0.5 group-open:rotate-225 motion-reduce:transition-none" />
        </summary>
        <nav aria-label="Article contents" className="vice-scrollbar max-h-[45svh] overflow-y-auto overscroll-contain border-t border-vice-lavender/12 p-2">
          <ContentsLinks items={items} activeId={activeId} />
        </nav>
      </details>

      <nav aria-label="Article contents" className="editorial-card hidden rounded-2xl border border-vice-lavender/15 lg:block">
        <p className="border-b border-vice-lavender/12 px-4 py-3 text-sm font-semibold text-vice-pink">Article contents</p>
        <div className="vice-scrollbar max-h-[calc(100svh-9rem)] overflow-y-auto overscroll-contain p-2">
          <ContentsLinks items={items} activeId={activeId} />
        </div>
      </nav>
    </>
  );
}
