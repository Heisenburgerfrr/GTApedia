import { EditorialArticleCard } from "@/components/EditorialArticleCard";
import { HubArticleGroup } from "@/components/HubArticleGroup";
import type { GtaHubCategory } from "@/data/gta-hub";
import type { WikiSummary } from "@/lib/wiki";

export interface HydratedHubCategory {
  category: GtaHubCategory;
  items: Array<{
    title: string;
    subtitle?: string;
    summary: WikiSummary | null;
  }>;
}

interface GtaHubSectionProps {
  categories: HydratedHubCategory[];
}

/** Displays the curated GTA and Rockstar article categories. */
export function GtaHubSection({ categories }: GtaHubSectionProps) {
  return (
    <section
      id="gta-hub"
      aria-labelledby="gta-hub-heading"
      className="editorial-section homepage-editorial scroll-mt-20 py-12 sm:py-16"
    >
      <div className="mb-8 border-b border-vice-lavender/15 pb-5">
        <h2
          id="gta-hub-heading"
          className="text-2xl font-semibold tracking-tight text-vice-pink sm:text-4xl"
        >
          GTA &amp; Rockstar Hub
        </h2>
        <nav aria-label="GTA Hub categories" className="swipe-track mt-4 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
          {categories.map(({ category }) => (
            <a
              key={category.id}
              href={`#cat-${category.id}`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-vice-lavender/15 px-4 text-sm font-medium text-vice-lavender hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vice-pink"
            >
              {category.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="space-y-9 lg:space-y-11">
        {categories.map(({ category, items }) => (
          <HubArticleGroup
            key={category.id}
            id={category.id}
            label={category.label}
            description={category.description}
            count={items.length}
          >
            {items.map((item) => (
              <EditorialArticleCard
                key={item.title}
                title={item.summary?.title ?? item.title}
                subtitle={item.subtitle ?? item.summary?.description}
                thumbnail={item.summary?.thumbnail}
                headingLevel={4}
              />
            ))}
          </HubArticleGroup>
        ))}
      </div>
    </section>
  );
}
