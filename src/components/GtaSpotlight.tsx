import Image from "next/image";
import Link from "next/link";
import { EditorialArticleCard } from "@/components/EditorialArticleCard";
import type { HydratedHubCategory } from "@/components/GtaHubSection";
import { getWikiHref, type WikiSummary } from "@/lib/wiki";

interface GtaSpotlightProps {
  summary: WikiSummary | null;
  relatedArticles: HydratedHubCategory["items"];
}

/** Highlights GTA VI and the real-world places behind its setting. */
export function GtaSpotlight({ summary, relatedArticles }: GtaSpotlightProps) {
  const title = summary?.title ?? "Grand Theft Auto VI";

  return (
    <section aria-labelledby="gta6-spotlight-heading" className="editorial-section homepage-editorial pt-12 pb-5 sm:pt-16">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 sm:mb-7">
        <h2 id="gta6-spotlight-heading" className="scroll-mt-24 text-2xl font-semibold tracking-tight text-vice-pink sm:text-4xl">
          GTA VI Spotlight
        </h2>
        <Link href="#gta-hub" className="inline-flex min-h-11 items-center text-sm font-semibold text-vice-lavender underline decoration-vice-pink/50 underline-offset-4 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink sm:text-base">
          Browse the GTA Hub
        </Link>
      </div>
      <Link
        href={getWikiHref(title)}
        prefetch={false}
        className="editorial-card group grid overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-pink md:grid-cols-[1.2fr_1fr]"
      >
        <div className="relative grid aspect-video place-items-center overflow-hidden bg-vice-navy md:order-2 md:aspect-auto md:min-h-72">
          <Image
            src="/brand/hero-bg.webp"
            alt=""
            fill
            sizes="(min-width: 120rem) 645px, (min-width: 48rem) 43vw, 92vw"
            className="object-cover opacity-75"
          />
          <Image
            src="/brand/vi-badge.webp"
            alt=""
            width={224}
            height={224}
            sizes="(min-width: 48rem) 208px, 144px"
            className="relative h-36 max-h-[80%] w-auto max-w-[70%] object-contain drop-shadow-xl sm:h-44 md:h-52"
          />
        </div>
        <div className="flex min-w-0 flex-col items-start justify-center p-5 sm:p-8 md:order-1 lg:p-10">
          <h3 className="text-3xl leading-tight font-semibold tracking-tight text-vice-lavender sm:text-4xl lg:text-5xl">
            {title}
          </h3>
          <p className="mt-3 line-clamp-3 max-w-[54ch] text-sm leading-relaxed text-vice-lavender-muted sm:text-base">
            {summary?.extract || "Explore Grand Theft Auto VI, from Vice City and the state of Leonida to the game’s characters and development."}
          </p>
          <span className="mt-5 rounded-full bg-vice-pink px-4 py-2.5 text-sm font-semibold text-vice-navy transition-colors group-hover:bg-vice-lavender">
            Read the article
          </span>
        </div>
      </Link>
      {relatedArticles.length > 0 && (
        <div className="spotlight-related grid swipe-track mt-4 gap-4 sm:mt-6 md:grid-cols-2 md:gap-6" role="region" aria-label="Related Spotlight articles" tabIndex={0}>
          {relatedArticles.map((item) => (
            <EditorialArticleCard
              key={item.title}
              title={item.summary?.title ?? item.title}
              subtitle={item.subtitle ?? item.summary?.description}
              thumbnail={item.summary?.thumbnail}
            />
          ))}
        </div>
      )}
    </section>
  );
}
