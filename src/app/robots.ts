import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "GPTBot",
          "CCBot",
          "Bytespider",
          "ClaudeBot",
          "PerplexityBot",
          "Amazonbot",
          "AhrefsBot",
          "SemrushBot",
        ],
        disallow: ["/"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/search", "/random"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
