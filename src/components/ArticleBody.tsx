"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import type { ArticleSection } from "@/lib/wiki-cleaner";

interface ArticleBodyProps {
  leadHtml: string;
  sections: ArticleSection[];
}

/**
 * Renders the Wikipedia lead content (always visible) followed by collapsible
 * mission-banner sections like Wikipedia's accordion view, plus Expand/Collapse All.
 * Intercepts internal /wiki/ link clicks for instant SPA navigation without full-page reloads.
 */
export function ArticleBody({ leadHtml, sections }: ArticleBodyProps) {
  const router = useRouter();
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const sec of sections) {
      initial[sec.id] = sec.defaultOpen;
    }
    return initial;
  });

  // Ensure each newly loaded article starts at the very top (unless a #hash is targeted)
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, []);

  function handleWikiLinkClick(e: MouseEvent<HTMLDivElement>) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    const target = (e.target as HTMLElement | null)?.closest("a");
    if (!target) return;
    const href = target.getAttribute("href");
    if (!href) return;
    if (href.startsWith("/wiki/")) {
      e.preventDefault();
      router.push(href);
    }
  }

  // Automatically expand a section when navigated to via hash (e.g. from Mini-Map TOC)
  useEffect(() => {
    function openFromHash() {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const targetSection = sections.find(
        (s) => s.id === hash || s.html.includes(`id="${hash}"`)
      );
      if (targetSection) {
        setOpenMap((prev) => ({ ...prev, [targetSection.id]: true }));
        requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        });
      }
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [sections]);

  function toggleSection(id: string) {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function setAll(open: boolean) {
    const next: Record<string, boolean> = {};
    for (const sec of sections) {
      next[sec.id] = open;
    }
    setOpenMap(next);
  }

  const allOpen = sections.length > 0 && sections.every((s) => openMap[s.id]);

  return (
    <div
      onClick={handleWikiLinkClick}
      className="wiki-prose text-[17px] leading-[1.75] text-vice-ink sm:text-[18px]"
    >
      {leadHtml && <div dangerouslySetInnerHTML={{ __html: leadHtml }} />}

      {sections.length > 0 && (
        <div className="mt-8 mb-4 flex items-center justify-between gap-3 border-b-2 border-vice-navy/15 pb-3">
          <span className="font-display text-sm tracking-widest text-vice-purple uppercase">
            {sections.length} Sections
          </span>
          <button
            type="button"
            onClick={() => setAll(!allOpen)}
            className="rounded-lg border-2 border-vice-navy bg-vice-cream-muted px-3 py-1 font-display text-sm tracking-wider text-vice-navy uppercase transition-colors hover:bg-vice-navy hover:text-vice-cream cursor-pointer"
          >
            {allOpen ? "Collapse All" : "Expand All"}
          </button>
        </div>
      )}

      <div className="space-y-4">
        {sections.map((sec) => {
          const isOpen = Boolean(openMap[sec.id]);
          return (
            <section key={sec.id} id={sec.id} className="scroll-mt-24">
              <h2 className="!my-0 !p-0 !border-0 !bg-transparent overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  aria-expanded={isOpen}
                  aria-controls={`panel-${sec.id}`}
                  className="flex w-full items-center justify-between gap-3 border-l-[5px] border-l-vice-pink border-b-2 border-b-vice-navy bg-gradient-to-r from-vice-pink/15 to-vice-orange/10 px-4 py-2 text-left font-display text-2xl leading-tight tracking-wide text-vice-navy uppercase transition-colors hover:from-vice-pink/25 hover:to-vice-orange/20 focus-visible:outline-2 focus-visible:outline-vice-cyan cursor-pointer sm:text-[1.65rem]"
                >
                  <span>{sec.title}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-vice-navy bg-vice-cream font-sans text-lg font-bold text-vice-navy"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
              </h2>

              {isOpen && (
                <div
                  id={`panel-${sec.id}`}
                  className="pt-3"
                  dangerouslySetInnerHTML={{ __html: sec.html }}
                />
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
