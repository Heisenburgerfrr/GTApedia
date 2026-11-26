import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { allGtaHubTitles } from "@/data/gta-hub";
import { getWikiHref } from "@/lib/wiki";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/about`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/search`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];

  const hubRoutes: MetadataRoute.Sitemap = allGtaHubTitles.map((title) => ({
    url: `${siteConfig.url}${getWikiHref(title)}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...hubRoutes];
}
