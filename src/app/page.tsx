import { Suspense } from "react";
import Image from "next/image";
import { cacheLife } from "next/cache";
import { siteConfig } from "@/config/site";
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

  return (
    <>
      <MotionSection delay={0.06}>
        <GtaSpotlight summary={spotlightSummary} />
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
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div className="h-64 animate-pulse rounded-2xl border-2 border-vice-border bg-vice-navy-elevated" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-56 animate-pulse rounded-xl border-2 border-vice-border bg-vice-navy-elevated"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      {/* 1. Hero Section */}
      <section
        aria-label="Welcome"
        className="relative z-20 bg-vice-navy px-4 py-14 text-center sm:px-6 sm:py-22"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Image
            src="/brand/hero-bg-4k.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-left md:object-center brightness-[1.22] saturate-[1.12]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-vice-navy/20 via-transparent to-vice-navy/45" />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl">
          <MotionSection>
            <p className="font-script text-2xl text-vice-yellow drop-shadow-[0_2px_10px_rgba(24,7,46,0.9)] sm:text-3xl">
              Vice City &amp; Leonida Edition
            </p>
            <h1 className="mt-3 flex justify-center">
              <Image
                src="/brand/logo.png"
                alt={siteConfig.name}
                width={640}
                height={208}
                priority
                className="h-24 w-auto drop-shadow-[0_12px_32px_rgba(24,7,46,0.85)] sm:h-32 md:h-36"
              />
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg font-medium tracking-wide text-vice-cream drop-shadow-[0_2px_8px_rgba(24,7,46,0.8)] sm:text-2xl">
              {siteConfig.tagline}
            </p>
          </MotionSection>

          <MotionSection delay={0.08}>
            <HeroSearch />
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
