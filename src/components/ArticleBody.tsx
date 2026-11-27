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
      className={`overflow-hidden rounded-2xl border-2 border-vice-navy bg-vice-cream-muted shadow-hard ${className}`}
    >
      <div className="border-b border-vice-navy/15 bg-sunset-gradient px-4 py-2.5 text-sm font-bold text-vice-navy">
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
 * and collapsible mission-banner sections.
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
      className="wiki-prose break-words text-[16.5px] leading-[1.75] text-vice-ink sm:text-[18px]"
    >
      {/* Desktop/Tablet: floated right beside lead just like desktop Wikipedia */}
      {infoboxHtml && (
        <QuickStatsBox
          html={infoboxHtml}
          className="max-md:hidden md:float-right md:mb-5 md:ml-7 md:w-72 lg:w-80"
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
        <div className="mt-8 mb-4 flex items-center justify-between gap-3 border-b-2 border-vice-navy/15 pb-3">
          <span className="font-display text-sm tracking-widest text-vice-purple uppercase">
            {sections.length} Sections
          </span>
          <button
            type="button"
            onClick={() => setAll(!anyOpen)}
            className="rounded-lg border-2 border-vice-navy bg-vice-cream-muted px-3 py-1 font-display text-sm tracking-wider text-vice-navy uppercase transition-colors hover:bg-vice-navy hover:text-vice-cream cursor-pointer"
          >
            {anyOpen ? "Collapse All" : "Expand All"}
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
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 border-l-[5px] border-l-vice-pink border-b-2 border-b-vice-navy bg-gradient-to-r from-vice-pink/15 to-vice-orange/10 px-3.5 py-2 text-left font-display text-xl leading-tight tracking-wide text-vice-navy uppercase transition-colors hover:from-vice-pink/25 hover:to-vice-orange/20 focus-visible:outline-2 focus-visible:outline-vice-cyan cursor-pointer sm:px-4 sm:text-[1.65rem]"
                >
                  <span className="min-w-0 break-words">{sec.title}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-vice-navy bg-vice-cream font-sans text-lg font-bold text-vice-navy"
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
