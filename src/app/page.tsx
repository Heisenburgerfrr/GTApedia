import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { allGtaHubTitles, gtaHubCategories } from "@/data/gta-hub";
import { getBatchSummaries, getFeatured, getSummary, type WikiSummary } from "@/lib/wiki";
import { HeroSearch } from "@/components/HeroSearch";
import { MotionSection } from "@/components/MotionSection";
import { GtaSpotlight } from "@/components/GtaSpotlight";
import {
  GtaHubSection,
  type HydratedHubCategory,
} from "@/components/GtaHubSection";
import { ExploreWikipediaSection } from "@/components/ExploreWikipediaSection";

async function fetchSummarySafe(title: string): Promise<WikiSummary | null> {
  const res = await getSummary(title);
  return res.ok ? res.data : null;
}

async function getCachedHomepageData() {
  "use cache";
  cacheLife("hours");

  const [spotlightSummary, featured, hubMap] = await Promise.all([
    fetchSummarySafe("Grand Theft Auto VI"),
    getFeatured(),
    getBatchSummaries(allGtaHubTitles),
  ]);

  const hydratedCategories: HydratedHubCategory[] = gtaHubCategories.map(
    (category) => ({
      category,
      items: category.entries.map((entry) => ({
        title: entry.title,
        subtitle: entry.subtitle,
        summary: hubMap[entry.title] ?? null,
      })),
    })
  );

  return { spotlightSummary, featured, hydratedCategories };
}

async function HomepageFeed() {
  const { spotlightSummary, featured, hydratedCategories } =
    await getCachedHomepageData();
  const spotlightPlaces = hydratedCategories
    .find(({ category }) => category.id === "gta-6")
    ?.items.filter(({ title }) => title === "Miami" || title === "Everglades") ?? [];

  return (
    <>
      <MotionSection delay={0.06}>
        <GtaSpotlight summary={spotlightSummary} relatedArticles={spotlightPlaces} />
      </MotionSection>

      <MotionSection delay={0.14}>
        <GtaHubSection categories={hydratedCategories} />
      </MotionSection>

      <MotionSection delay={0.2}>
        <ExploreWikipediaSection featured={featured} />
      </MotionSection>
    </>
  );
}

function HomepageFeedSkeleton() {
  return (
    <div className="editorial-section homepage-editorial space-y-6 py-12 sm:py-16" aria-hidden="true">
      <div className="h-8 w-56 max-w-full rounded bg-vice-navy-elevated motion-safe:animate-pulse" />
      <div className="editorial-card h-72 rounded-2xl motion-safe:animate-pulse" />
      <div className="spotlight-related grid swipe-track gap-4 md:grid-cols-2 md:gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="editorial-card overflow-hidden rounded-2xl motion-safe:animate-pulse"
          >
            <div className="aspect-video bg-vice-navy-elevated" />
            <div className="editorial-article-copy" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <section
        aria-labelledby="home-heading"
        className="relative z-20 border-b border-vice-lavender/10 bg-vice-navy-top"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="home-hero-art absolute inset-y-0 right-0 w-full md:w-3/4">
            <Image
              src="/brand/hero-bg-4k.jpg"
              alt=""
              fill
              fetchPriority="high"
              sizes="(min-width: 768px) 75vw, 100vw"
              className="object-cover object-[62%_center] opacity-60 md:opacity-90"
            />
          </div>
          <div className="home-hero-shade absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-23 lg:px-12 lg:py-26">
          <MotionSection>
            <p className="mb-4 font-script text-3xl text-vice-pink sm:text-4xl">
              Vice City &amp; Leonida
            </p>
            <h1 id="home-heading" className="max-w-4xl font-display text-[clamp(2.1rem,8.6vw,5.75rem)] leading-[1.02] font-bold tracking-tight text-vice-lavender uppercase">
              Every article.
              <span className="block text-vice-pink">Vice City style.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-vice-lavender sm:text-lg">
              Explore the world of GTA VI, or read any article from English Wikipedia.
            </p>
          </MotionSection>

          <MotionSection delay={0.08}>
            <HeroSearch />
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-vice-lavender">
              <Link href="/#gta-hub" className="underline decoration-vice-pink/50 underline-offset-4 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-pink">
                Browse the GTA Hub
              </Link>
              <a href="/random" className="underline decoration-vice-pink/50 underline-offset-4 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-pink">
                Random article
              </a>
            </div>
          </MotionSection>
        </div>
      </section>

      {/* 2. GTA 6 Spotlight, 3. GTA Hub, 4. Explore all of Wikipedia */}
      <Suspense fallback={<HomepageFeedSkeleton />}>
        <HomepageFeed />
      </Suspense>
    </>
  );
}
