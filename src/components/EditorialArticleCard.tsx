import Link from "next/link";
import { ArticleTileThumbnail } from "@/components/ArticleTileThumbnail";
import { getWikiHref, type WikiThumbnail } from "@/lib/wiki";

interface EditorialArticleCardProps {
  title: string;
  subtitle?: string | null;
  thumbnail?: WikiThumbnail | null;
  headingLevel?: 3 | 4;
  eyebrow?: string;
}

/** Shows an article as a linked editorial tile with reserved artwork space. */
export function EditorialArticleCard({
  title,
  subtitle,
  thumbnail,
  headingLevel = 3,
  eyebrow,
}: EditorialArticleCardProps) {
  const Heading = headingLevel === 4 ? "h4" : "h3";

  return (
    <Link href={getWikiHref(title)} prefetch={false} className="editorial-card editorial-article">
      <div className="editorial-artwork" aria-hidden="true">
        <ArticleTileThumbnail title={title} thumbnail={thumbnail} />
      </div>
      <div className="editorial-article-copy">
        <div>
          {eyebrow && <p className="mb-1.5 text-xs font-semibold text-vice-pink">{eyebrow}</p>}
          <Heading className="editorial-article-title">{title}</Heading>
        </div>
        {subtitle && <p className="editorial-article-subtitle">{subtitle}</p>}
      </div>
    </Link>
  );
}
