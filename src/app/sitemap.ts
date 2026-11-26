import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { allGtaHubTitles } from "@/data/gta-hub";
import { getWikiHref } from "@/lib/wiki";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-11-26T00:00:00Z");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const hubRoutes: MetadataRoute.Sitemap = allGtaHubTitles.map((title) => ({
    url: `${siteConfig.url}${getWikiHref(title)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: title === "Grand Theft Auto VI" ? 0.95 : 0.8,
  }));

  return [...staticRoutes, ...hubRoutes];
}
