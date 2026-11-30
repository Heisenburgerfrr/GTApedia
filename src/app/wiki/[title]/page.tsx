import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { allGtaHubTitles } from "@/data/gta-hub";
import { getWikiHref } from "@/lib/wiki";
import { socialMetadata } from "@/lib/social-metadata";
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

  const description = decodedTitle === "Grand Theft Auto VI"
    ? "Explore GTA VI’s setting, characters, gameplay, and development in GTApedia’s Wikipedia reader."
    : `Read the English Wikipedia article on ${decodedTitle} on ${siteConfig.name}.`;
  const isCurated = HUB_SLUGS.has(rawTitle);
  const path = getWikiHref(decodedTitle);
  return {
    title: decodedTitle,
    description,
    robots: { index: isCurated, follow: true },
    alternates: isCurated ? { canonical: path } : undefined,
    ...socialMetadata(`${decodedTitle} | ${siteConfig.name}`, description, path, "article"),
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
