import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/Logo";

/**
 * Rockstar-style centered site footer with white logo, stacked pill notice,
 * navigation links, takedown contact, and Wikipedia CC BY-SA 4.0 attribution.
 * Leaves bottom padding for a future fixed bottom-right widget.
 */
export function Footer() {
  return (
    <footer className="bg-transparent text-vice-cream/80 pb-20 sm:pb-14">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-7 px-4 py-12 text-center sm:px-6 sm:py-16">
        {/* Centered White Brand Mark */}
        <Logo size="md" variant="mono" />

        {/* Stacked Rockstar-style Pill Notice */}
        <div className="w-full rounded-3xl border border-vice-border/60 bg-vice-navy-elevated/35 px-6 py-5 text-center backdrop-blur-sm sm:px-10 sm:py-6">
          <p className="font-display text-lg tracking-widest text-vice-cream uppercase">
            {siteConfig.name} &bull;{" "}
            <span className="text-vice-pink">Unofficial Fan Project</span>
          </p>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-vice-cream/70 sm:text-sm">
            {siteConfig.disclaimer}
          </p>
        </div>

        {/* Centered Navigation & Contact Links */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-vice-cream/65"
        >
          {siteConfig.navLinks.map((link) =>
            link.href === "/random" ? (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-vice-cream"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-vice-cream"
              >
                {link.label}
              </Link>
            )
          )}
          <a
            href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(`${siteConfig.name} Inquiry`)}`}
            className="text-vice-cream/80 underline decoration-vice-pink/60 underline-offset-4 transition-colors hover:text-vice-pink"
          >
            {siteConfig.email}
          </a>
        </nav>

        {/* Attribution Fine Print */}
        <p className="max-w-lg text-[11px] leading-relaxed text-vice-cream/50">
          {siteConfig.attribution}{" "}
          <a
            href={`https://${siteConfig.wikiLang}.wikipedia.org/`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-vice-cream/30 underline-offset-2 hover:text-vice-cream"
          >
            Wikipedia ({siteConfig.wikiLang.toUpperCase()})
          </a>
        </p>
      </div>
    </footer>
  );
}
