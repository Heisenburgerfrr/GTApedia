import type { ReactNode } from "react";

export const statusPrimaryAction = "inline-flex min-h-11 items-center justify-center rounded-full bg-vice-pink px-5 text-sm font-semibold text-vice-navy transition-colors hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink";
export const statusSecondaryAction = "inline-flex min-h-11 items-center justify-center rounded-full border border-vice-lavender/25 px-5 text-sm font-semibold text-vice-lavender transition-colors hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink";

interface PageStatusProps {
  label: string;
  title: string;
  children: ReactNode;
}

/** Gives route recovery screens the same editorial layout as the reader. */
export function PageStatus({ label, title, children }: PageStatusProps) {
  return (
    <section aria-labelledby="page-status-title" className="editorial-section flex min-h-[min(60svh,36rem)] items-center py-10 sm:py-16">
      <div className="editorial-card mx-auto w-full max-w-3xl rounded-2xl border border-vice-lavender/15 p-5 sm:p-10">
        <p className="text-xs font-semibold tracking-wide text-vice-pink uppercase">{label}</p>
        <h1 id="page-status-title" className="mt-3 font-display text-4xl leading-tight tracking-tight text-vice-lavender sm:text-6xl">{title}</h1>
        <div className="mt-3 max-w-prose leading-relaxed text-vice-lavender-muted">{children}</div>
      </div>
    </section>
  );
}
