"use client";

import { useEffect, useState } from "react";
import { ExploreWikipediaSection } from "@/components/ExploreWikipediaSection";
import { GtaHubSection, type HydratedHubCategory } from "@/components/GtaHubSection";
import { GtaSpotlight } from "@/components/GtaSpotlight";
import { MotionSection } from "@/components/MotionSection";
import { allGtaHubTitles, gtaHubCategories } from "@/data/gta-hub";
import { getBatchSummaries, getFeatured, type WikiFeaturedFeed, type WikiSummary } from "@/lib/wiki";

const CACHE_DURATION_MS = 5 * 60 * 1000;
const EMPTY_SUMMARIES: Record<string, WikiSummary> = {};
let homepageRequests: {
  expires: number;
  summaries: Promise<Record<string, WikiSummary>>;
  featured: Promise<WikiFeaturedFeed>;
} | undefined;

/** Shows the curated links immediately and enriches them directly from Wikipedia. */
export function HomepageFeed() {
  const [summaries, setSummaries] = useState(EMPTY_SUMMARIES);
  const [featured, setFeatured] = useState<WikiFeaturedFeed | null>(null);

  useEffect(() => {
    const now = Date.now();
    if (!homepageRequests || homepageRequests.expires <= now) {
      homepageRequests = {
        expires: now + CACHE_DURATION_MS,
        summaries: getBatchSummaries(allGtaHubTitles),
        featured: getFeatured(),
      };
    }
    let mounted = true;
    void homepageRequests.summaries.then((data) => { if (mounted) setSummaries(data); });
    void homepageRequests.featured.then((data) => { if (mounted) setFeatured(data); });
    return () => { mounted = false; };
  }, []);

  const categories: HydratedHubCategory[] = gtaHubCategories.map((category) => ({
    category,
    items: category.entries.map((entry) => ({ ...entry, summary: summaries[entry.title] ?? null })),
  }));
  const spotlightPlaces = categories.find(({ category }) => category.id === "gta-6")?.items
    .filter(({ title }) => title === "Miami" || title === "Everglades") ?? [];

  return (
    <>
      <MotionSection delay={0.06}>
        <GtaSpotlight summary={summaries["Grand Theft Auto VI"] ?? null} relatedArticles={spotlightPlaces} />
      </MotionSection>
      <MotionSection delay={0.14}>
        <GtaHubSection categories={categories} />
      </MotionSection>
      <MotionSection delay={0.2}>
        <ExploreWikipediaSection featured={featured} />
      </MotionSection>
    </>
  );
}
