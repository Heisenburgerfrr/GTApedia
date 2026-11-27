import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { allGtaHubTitles } from "@/data/gta-hub";
import { getWikiHref } from "@/lib/wiki";
import { ArticleSkeleton } from "@/components/ArticleSkeleton";
import { ClientArticleReader } from "@/components/ClientArticleReader";

// Colons are invalid in the prerender output filenames on Windows.
const HUB_SLUGS = new Set(
  allGtaHubTitles.filter((title) => !title.includes(":")).map((title) => title.replace(/\s+/g, "_"))
);

/**
 * Pre-renders lightweight reader pages for curated GTA Hub titles.
 */
export function generateStaticParams() {
  return Array.from(HUB_SLUGS, (title) => ({ title }));
}

function decodeParamTitle(raw: string): string {
  try {
    return decodeURIComponent(raw).replace(/_/g, " ").trim();
  } catch {
    return raw.replace(/_/g, " ").trim();
  }
}

/** Builds article metadata from the URL without contacting Wikipedia. */
export async function generateMetadata({
  params,
}: PageProps<"/wiki/[title]">): Promise<Metadata> {
  const { title: rawTitle } = await params;
  const decodedTitle = decodeParamTitle(rawTitle);

  const description = `Read ${decodedTitle} on ${siteConfig.name} — ${siteConfig.tagline}`;
  const isCurated = HUB_SLUGS.has(rawTitle);
  return {
    title: decodedTitle,
    description,
    robots: { index: isCurated, follow: true },
    alternates: isCurated ? { canonical: getWikiHref(decodedTitle) } : undefined,
    openGraph: {
      type: "article",
      siteName: siteConfig.name,
      url: `${siteConfig.url}${getWikiHref(decodedTitle)}`,
      title: `${decodedTitle} | ${siteConfig.name}`,
      description,
      images: [{ url: "/brand/social-preview.jpg", alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${decodedTitle} | ${siteConfig.name}`,
      description,
      images: ["/brand/social-preview.jpg"],
    },
  };
}

async function ArticleContent({
  params,
}: {
  params: PageProps<"/wiki/[title]">["params"];
}) {
  const { title: rawTitle } = await params;
  const requestedTitle = decodeParamTitle(rawTitle);

  return <ClientArticleReader key={requestedTitle} requestedTitle={requestedTitle} />;
}

/** Serves the article shell and hands content loading to the browser. */
export default function WikiArticlePage({
  params,
}: PageProps<"/wiki/[title]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}
