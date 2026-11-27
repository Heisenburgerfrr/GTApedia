import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/Logo";

/**
 * Site navigation, project information, and Wikipedia attribution.
 * Leaves bottom padding for a future fixed bottom-right widget.
 */
export function Footer() {
  return (
    <footer className="border-t border-vice-lavender/10 text-vice-lavender-muted pb-20 sm:pb-14">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1fr_auto] lg:px-12">
        <div>
          <Logo />
          <p className="mt-4 max-w-lg text-sm leading-relaxed">
            {siteConfig.disclaimer}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex max-w-sm flex-wrap content-start items-center gap-x-5 gap-y-3 text-sm font-medium text-vice-lavender md:justify-end"
        >
          {siteConfig.navLinks.map((link) =>
            link.href === "/random" ? (
              <a
                key={link.href}
                href={link.href}
                  className="transition-colors hover:text-vice-pink"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                  className="transition-colors hover:text-vice-pink"
              >
                {link.label}
              </Link>
            )
          )}
          <a
            href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(`${siteConfig.name} Inquiry`)}`}
            className="underline decoration-vice-pink/60 underline-offset-4 transition-colors hover:text-vice-pink"
          >
            {siteConfig.email}
          </a>
        </nav>

        <p className="border-t border-vice-lavender/10 pt-5 text-xs leading-relaxed md:col-span-2">
          {siteConfig.attribution}{" "}
          <a
            href={`https://${siteConfig.wikiLang}.wikipedia.org/`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-vice-lavender/40 underline-offset-2 hover:text-vice-pink"
          >
            Wikipedia ({siteConfig.wikiLang.toUpperCase()})
          </a>
        </p>
      </div>
    </footer>
  );
}
