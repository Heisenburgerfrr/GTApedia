import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import { siteConfig } from "@/config/site";
import { gtaHubCategories } from "@/data/gta-hub";
import { getFeatured, getSummary, type WikiSummary } from "@/lib/wiki";
import { PalmSilhouettes } from "@/components/PalmSilhouettes";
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

async function HomepageFeed() {
  await connection();
  const [spotlightSummary, featured, hydratedCategories] = await Promise.all([
    fetchSummarySafe("Grand Theft Auto VI"),
    getFeatured(),
    Promise.all(
      gtaHubCategories.map(async (category): Promise<HydratedHubCategory> => {
        const items = await Promise.all(
          category.entries.map(async (entry) => ({
            title: entry.title,
            subtitle: entry.subtitle,
            summary: await fetchSummarySafe(entry.title),
          }))
        );
        return { category, items };
      })
    ),
  ]);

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
        className="relative overflow-hidden bg-sunset-hero px-4 py-14 text-center sm:px-6 sm:py-20"
      >
        <PalmSilhouettes />

        <div className="relative z-10 mx-auto max-w-4xl">
          <MotionSection>
            <p className="font-script text-2xl text-vice-yellow drop-shadow-[0_2px_10px_rgba(24,7,46,0.9)] sm:text-3xl">
              Vice City &amp; Leonida Edition
            </p>
            <h1 className="mt-3 flex justify-center">
              <Image
                src="/brand/logo-mono.png"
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
