import { siteConfig } from "@/config/site";

export default function HomePage() {
  return (
    <section className="relative overflow-hidden bg-sunset-hero px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
          <p className="font-display text-sm tracking-widest text-vice-purple uppercase">
            Welcome to Vice City &amp; Los Santos
          </p>
          <h1 className="mt-2 font-display text-5xl tracking-wide text-vice-navy uppercase sm:text-7xl">
            {siteConfig.name}
          </h1>
          <p className="mt-3 max-w-2xl text-lg font-medium leading-relaxed text-vice-ink-muted sm:text-xl">
            {siteConfig.tagline}
          </p>
          <div className="mt-6 rounded-xl border-2 border-vice-navy bg-vice-cream-muted p-4 text-sm leading-relaxed text-vice-ink">
            Phase 1 foundation is active: Tailwind CSS v4 design tokens,{" "}
            <span className="font-semibold">Bebas Neue</span> &amp;{" "}
            <span className="font-semibold">DM Sans</span> typography,{" "}
            <code className="rounded bg-vice-navy/10 px-1.5 py-0.5 font-mono text-xs">
              config/site.ts
            </code>
            , header, footer, and responsive layout are wired up.
          </div>
        </div>
      </div>
    </section>
  );
}
