import Image from "next/image";
import Link from "next/link";
import type { GtaHubCategory } from "@/data/gta-hub";
import { getWikiHref, type WikiSummary } from "@/lib/wiki";

export interface HydratedHubCategory {
  category: GtaHubCategory;
  items: Array<{
    title: string;
    subtitle?: string;
    summary: WikiSummary | null;
  }>;
}

interface GtaHubSectionProps {
  categories: HydratedHubCategory[];
}

export function GtaHubSection({ categories }: GtaHubSectionProps) {
  return (
    <section
      id="gta-hub"
      aria-labelledby="gta-hub-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
    >
      <div className="mb-8 border-b-2 border-vice-border pb-4">
        <p className="font-display text-sm tracking-widest text-vice-orange uppercase">
          Curated Lore &amp; Real-World Roots
        </p>
        <h2
          id="gta-hub-heading"
          className="mt-1 font-display text-4xl tracking-wider text-vice-cream uppercase sm:text-5xl"
        >
          GTA &amp; Rockstar Hub
        </h2>
      </div>

      <div className="space-y-12">
        {categories.map(({ category, items }) => (
          <div key={category.id} aria-labelledby={`cat-${category.id}`}>
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3
                id={`cat-${category.id}`}
                className="font-display text-2xl tracking-wider text-vice-orange uppercase sm:text-3xl"
              >
                {category.label}
              </h3>
              <p className="text-sm text-vice-cream/70">{category.description}</p>
            </div>

            <div className="vice-scrollbar flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 md:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => {
                const displayTitle = item.summary?.title ?? item.title;
                const desc =
                  item.subtitle ??
                  item.summary?.description ??
                  "Wikipedia article";

                return (
                  <Link
                    key={item.title}
                    href={getWikiHref(displayTitle)}
                    className="vice-card group flex w-[74vw] max-w-[270px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-vice-cream text-vice-ink hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan sm:w-auto sm:max-w-none"
                  >
                    <div className="relative h-48 w-full overflow-hidden border-b-2 border-vice-navy bg-vice-navy-elevated">
                      {item.summary?.thumbnail ? (
                        <>
                          {/* Ambient blurred backdrop so vertical/portrait images have no black bars */}
                          <Image
                            src={item.summary.thumbnail.source}
                            alt=""
                            fill
                            unoptimized
                            aria-hidden="true"
                            sizes="(max-width: 768px) 256px, 300px"
                            className="scale-110 object-cover opacity-55 blur-xl"
                          />
                          <Image
                            src={item.summary.thumbnail.source}
                            alt={displayTitle}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 256px, 300px"
                            className="relative z-10 object-contain p-2 drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                          />
                        </>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-sunset-gradient px-3 text-center">
                          <span className="font-display text-2xl tracking-wider text-vice-cream uppercase">
                            {displayTitle}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h4 className="font-display text-xl leading-tight tracking-wide text-vice-navy uppercase line-clamp-2">
                          {displayTitle}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-vice-ink-muted line-clamp-2">
                          {desc}
                        </p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold tracking-wider text-vice-purple uppercase transition-transform duration-200 group-hover:translate-x-1">
                        Read Article &rarr;
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
