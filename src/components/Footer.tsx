import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/Logo";

/**
 * Site-wide footer with disclaimer, takedown contact link, and Wikipedia CC BY-SA 4.0 attribution.
 * Includes extra bottom padding to leave room for a future fixed bottom-right widget.
 */
export function Footer() {
  return (
    <footer className="border-t-2 border-vice-border bg-vice-navy text-vice-cream/85 pb-20 sm:pb-14">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xl space-y-3">
          <Logo size="sm" />
          <p className="text-sm leading-relaxed text-vice-cream/80">
            {siteConfig.disclaimer}
          </p>
          <p className="text-xs leading-relaxed text-vice-cream/65">
            {siteConfig.attribution}{" "}
            <a
              href={`https://${siteConfig.wikiLang}.wikipedia.org/`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-vice-orange underline-offset-2 hover:text-vice-orange"
            >
              Wikipedia ({siteConfig.wikiLang.toUpperCase()})
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm md:items-end">
          <p className="font-display text-lg tracking-wider text-vice-orange uppercase">
            Contact &amp; Takedowns
          </p>
          <a
            href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(`${siteConfig.name} Inquiry`)}`}
            className="text-vice-cream underline decoration-vice-pink underline-offset-4 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-vice-cyan rounded-sm"
          >
            {siteConfig.email}
          </a>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-vice-cream/70">
            {siteConfig.navLinks.map((link) =>
              link.href === "/random" ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-vice-cream underline-offset-2 hover:underline"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-vice-cream underline-offset-2 hover:underline"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
