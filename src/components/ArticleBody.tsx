"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import type { ArticleSection } from "@/lib/wiki-cleaner";

interface ArticleBodyProps {
  leadFirstParaHtml: string;
  leadRestHtml: string;
  sections: ArticleSection[];
  infoboxHtml?: string | null;
}

function QuickStatsBox({
  html,
  className,
}: {
  html: string;
  className: string;
}) {
  return (
    <aside
      aria-label="Article quick stats"
      className={`overflow-hidden rounded-xl border border-vice-navy/15 bg-vice-cream-muted ${className}`}
    >
      <div className="border-b border-vice-navy/15 bg-vice-pink px-4 py-2.5 text-sm font-semibold text-vice-navy">
        Quick Stats
      </div>
      <div
        className="wiki-infobox overflow-x-auto p-3"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </aside>
  );
}

/**
 * Renders the Wikipedia lead content (always visible), Quick Stats infobox
 * (floated right on md+ beside the lead, or stacked below the lead on mobile),
 * and collapsible sections.
 */
export function ArticleBody({
  leadFirstParaHtml,
  leadRestHtml,
  sections,
  infoboxHtml,
}: ArticleBodyProps) {
  const router = useRouter();
  const bodyRef = useRef<HTMLDivElement>(null);
  const pendingAnchor = useRef<HTMLElement | null>(null);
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
    if (href.startsWith("#") && target.hash === window.location.hash) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
    if (href.startsWith("/wiki/")) {
      e.preventDefault();
      router.push(href);
    }
  }

  // Automatically expand a section when navigated to via hash (e.g. from Mini-Map TOC)
  useEffect(() => {
    function openFromHash() {
      pendingAnchor.current = null;
      const fragment = window.location.hash.slice(1);
      if (!fragment) return;
      let id = fragment;
      try {
        id = decodeURIComponent(fragment);
      } catch {
        // Keep the literal fragment when percent encoding is malformed.
      }
      const targets = bodyRef.current?.querySelectorAll<HTMLElement>(`#${CSS.escape(id)}`);
      const target = targets && Array.from(targets).find((element) =>
        element.getClientRects().length > 0 || element.closest("[data-article-section]")
      );
      if (!target) return;
      const section = target.closest<HTMLElement>("[data-article-section]");
      if (!section) {
        target.scrollIntoView();
        return;
      }
      pendingAnchor.current = target;
      setOpenMap((prev) => ({ ...prev, [section.id]: true }));
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  useEffect(() => {
    const target = pendingAnchor.current;
    if (!target || target.closest("[hidden]")) return;
    target.scrollIntoView();
    pendingAnchor.current = null;
  }, [openMap]);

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

  const anyOpen = sections.some((s) => openMap[s.id]);

  return (
    <div
      ref={bodyRef}
      onClick={handleWikiLinkClick}
      className="wiki-prose text-[16.5px] leading-[1.75] text-vice-ink [overflow-wrap:anywhere] sm:text-[18px]"
    >
      {/* Desktop/Tablet: floated right beside lead just like desktop Wikipedia */}
      {infoboxHtml && (
        <QuickStatsBox
          html={infoboxHtml}
          className="max-md:hidden md:float-right md:mb-5 md:ml-6 md:w-[min(38%,18rem)]"
        />
      )}

      {leadFirstParaHtml && (
        <div dangerouslySetInnerHTML={{ __html: leadFirstParaHtml }} />
      )}

      {/* Mobile: Quick Stats shown right under the VERY FIRST paragraph just like Wikipedia */}
      {infoboxHtml && (
        <QuickStatsBox html={infoboxHtml} className="my-6 md:hidden" />
      )}

      {leadRestHtml && (
        <div dangerouslySetInnerHTML={{ __html: leadRestHtml }} />
      )}

      {sections.length > 0 && (
        <div className="mt-8 mb-4 flex items-center justify-between gap-3 border-b border-vice-navy/15 pb-3">
          <span className="text-sm font-semibold text-vice-purple">
            {sections.length} {sections.length === 1 ? "section" : "sections"}
          </span>
          <button
            type="button"
            onClick={() => setAll(!anyOpen)}
            className="min-h-11 cursor-pointer rounded-full border border-vice-navy/20 px-4 text-sm font-semibold text-vice-purple transition-colors hover:border-vice-purple hover:bg-vice-cream-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-purple"
          >
            {anyOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      )}

      <div className="space-y-4">
        {sections.map((sec) => {
          const isOpen = Boolean(openMap[sec.id]);
          return (
            <section key={sec.id} id={sec.id} data-article-section className="scroll-mt-24">
              <h2 className="!my-0 !p-0 !border-0 !bg-transparent overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  aria-expanded={isOpen}
                  aria-controls={`panel-${sec.id}`}
                  className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-vice-navy/12 bg-vice-pink/22 px-3.5 py-2.5 text-left font-sans text-lg leading-tight font-semibold tracking-tight text-vice-navy transition-colors hover:bg-vice-pink/45 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vice-purple sm:px-4 sm:text-[1.35rem]"
                >
                  <span className="min-w-0 break-words">{sec.title}</span>
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-vice-cream/75 text-base font-semibold text-vice-purple"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
              </h2>

              <div
                id={`panel-${sec.id}`}
                hidden={!isOpen}
                className="pt-3"
                dangerouslySetInnerHTML={{ __html: sec.html }}
              />
            </section>
          );
        })}
      </div>
    </div>
  );
}
