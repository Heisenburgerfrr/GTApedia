import Link from "next/link";
import { getWikiHref, type WikiSearchItem } from "@/lib/wiki";

type ArticleNoticeProps =
  | { requestedTitle: string; suggestions: WikiSearchItem[]; error?: never }
  | { requestedTitle: string; error: string; suggestions?: never };

/** Shares the article recovery UI across both loading paths. */
export function ArticleNotice({ requestedTitle, suggestions, error }: ArticleNoticeProps) {
  return (
    <section className="editorial-section py-12 sm:py-18">
      <div className="editorial-card mx-auto max-w-3xl rounded-2xl border border-vice-lavender/15 p-5 sm:p-8">
        <h1 className="font-display text-3xl leading-tight text-vice-lavender [overflow-wrap:anywhere] sm:text-5xl">
          {error !== undefined ? "Could not load this article" : `Couldn’t find “${requestedTitle}”`}
        </h1>
        <p className="mt-3 max-w-prose text-vice-lavender-muted">
          {error || "Wikipedia has no article at this title. Try a related result or search for the topic."}
        </p>
        {suggestions && suggestions.length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold text-vice-lavender">Related results</h2>
            <ul className="mt-2 divide-y divide-vice-lavender/12">
              {suggestions.map((item) => (
                <li key={item.pageid}>
                  <Link href={getWikiHref(item.title)} prefetch={false} className="flex min-h-11 items-center rounded-md px-2 py-2 text-sm font-semibold text-vice-lavender [overflow-wrap:anywhere] hover:bg-vice-lavender/8 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-vice-pink">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href={`/search?q=${encodeURIComponent(requestedTitle)}`} className="inline-flex min-h-11 items-center rounded-full bg-vice-pink px-5 text-sm font-semibold text-vice-navy hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
            Search this topic
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full border border-vice-lavender/25 px-5 text-sm font-semibold text-vice-lavender hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
