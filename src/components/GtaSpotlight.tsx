import Image from "next/image";
import Link from "next/link";
import { getWikiHref, type WikiSummary } from "@/lib/wiki";

interface GtaSpotlightProps {
  summary: WikiSummary | null;
}

export function GtaSpotlight({ summary }: GtaSpotlightProps) {
  if (!summary) return null;

  return (
    <section aria-labelledby="gta6-spotlight-heading" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
        <Image
          src="/brand/vi-badge.png"
          alt="VI"
          width={40}
          height={40}
          className="h-8 w-8 object-contain drop-shadow-md sm:h-9 sm:w-9"
        />
        <span className="inline-block rounded-md bg-vice-pink px-2.5 py-0.5 font-display text-sm tracking-widest text-vice-cream uppercase">
          Featured Intel
        </span>
        <h2
          id="gta6-spotlight-heading"
          className="font-display text-3xl tracking-wider text-vice-cream uppercase sm:text-4xl"
        >
          GTA 6 Spotlight
        </h2>
      </div>

      <Link
        href={getWikiHref(summary.title)}
        className="vice-card group block overflow-hidden rounded-2xl bg-vice-cream text-vice-ink hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-cyan"
      >
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
          <div className="p-6 sm:p-8 md:col-span-7 lg:col-span-8">
            <p className="font-display text-sm tracking-widest text-vice-purple uppercase">
              {summary.description ?? "Upcoming Action-Adventure Game"}
            </p>
            <h3 className="mt-1 font-display text-4xl tracking-wide text-vice-navy uppercase sm:text-5xl">
              {summary.title}
            </h3>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-vice-ink-muted line-clamp-4 sm:text-lg">
              {summary.extract}
            </p>
            <span className="mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-vice-navy bg-sunset-gradient px-5 py-2.5 font-display text-xl tracking-wider text-vice-cream uppercase shadow-hard">
              Open Dossier &rarr;
            </span>
          </div>

          {summary.thumbnail && (
            <div className="relative h-60 w-full overflow-hidden border-t-3 border-vice-navy bg-vice-navy md:col-span-5 md:h-full md:min-h-[300px] md:border-t-0 md:border-l-3 lg:col-span-4">
              <Image
                src={summary.thumbnail.source}
                alt=""
                fill
                unoptimized
                aria-hidden="true"
                sizes="(max-width: 768px) 100vw, 400px"
                className="scale-110 object-cover opacity-50 blur-xl"
              />
              <Image
                src={summary.thumbnail.source}
                alt={summary.title}
                fill
                priority
                unoptimized
                sizes="(max-width: 768px) 100vw, 400px"
                className="relative z-10 object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </div>
          )}
        </div>
      </Link>
    </section>
  );
}
