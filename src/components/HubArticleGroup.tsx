"use client";

import { useState, type ReactNode } from "react";

/** Shows two rows on larger screens before the reader expands the category. */
export function HubArticleGroup({ id, label, description, count, children }: {
  id: string;
  label: string;
  description: string;
  count: number;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const headingId = `cat-${id}`;
  const gridId = `articles-${id}`;

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h3 id={headingId} className="scroll-mt-24 text-xl font-semibold tracking-tight text-vice-lavender sm:text-2xl">
            {label}
          </h3>
          <p className="mt-1 text-sm text-vice-lavender-muted">{description}</p>
        </div>
        {count > 4 && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={gridId}
            onClick={() => setExpanded(!expanded)}
            className={`group hidden min-h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-full border border-vice-lavender/20 px-4 text-sm font-semibold text-vice-lavender transition-colors hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink aria-expanded:bg-vice-pink/10 aria-expanded:text-vice-pink md:inline-flex ${count <= 6 ? "min-[68rem]:hidden" : ""}`}
          >
            {expanded ? "Show fewer" : `Show all ${count}`}
            <span aria-hidden="true" className="size-2 -translate-y-0.5 rotate-45 border-r border-b transition-transform group-aria-expanded:translate-y-0.5 group-aria-expanded:rotate-225 motion-reduce:transition-none" />
          </button>
        )}
      </div>
      <div id={gridId} className="editorial-grid hub-grid swipe-track" data-expanded={expanded} role="region" aria-labelledby={headingId} tabIndex={0}>
        {children}
      </div>
    </section>
  );
}
