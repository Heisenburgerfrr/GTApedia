import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `About ${siteConfig.name} — ${siteConfig.tagline}`,
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="vice-card rounded-2xl bg-vice-cream p-6 text-vice-ink sm:p-10">
        <p className="font-script text-2xl text-vice-purple">
          {siteConfig.tagline}
        </p>
        <h1 className="mt-1 font-display text-5xl tracking-wide text-vice-navy uppercase">
          About {siteConfig.name}
        </h1>

        <div className="mt-6 space-y-4 text-base leading-relaxed text-vice-ink-muted sm:text-[17px]">
          <p>
            <strong className="text-vice-navy">{siteConfig.name}</strong> is a
            full Wikipedia reader styled after Vice City and Leonida. While the
            homepage spotlights Grand Theft Auto and Rockstar Games lore, every
            article on English Wikipedia can be searched, opened, and read live.
          </p>
          <p>
            All article summaries, full HTML, search results, and featured feeds
            are fetched directly from Wikipedia&apos;s public REST and Action
            APIs—no database, no accounts, and no tracking.
          </p>
          <div className="rounded-xl border-2 border-vice-navy bg-vice-cream-muted p-4 text-sm text-vice-ink">
            <p className="font-semibold text-vice-navy">Disclaimer</p>
            <p className="mt-1">{siteConfig.disclaimer}</p>
            <p className="mt-2">{siteConfig.attribution}</p>
          </div>
          <p className="text-sm">
            Questions or takedown requests:{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="font-semibold text-vice-purple underline decoration-vice-pink underline-offset-2 hover:text-vice-pink"
            >
              {siteConfig.email}
            </a>
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-xl border-2 border-vice-navy bg-sunset-gradient px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-hard"
          >
            Back to Home
          </Link>
          <Link
            href="/random"
            className="rounded-xl border-2 border-vice-navy bg-vice-cream-muted px-5 py-2.5 font-display text-lg tracking-wider text-vice-navy uppercase"
          >
            Random Article
          </Link>
        </div>
      </div>
    </section>
  );
}
