"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getWikiHref, type WikiPrefixSuggestion } from "@/lib/wiki";

const suggestCache = new Map<string, WikiPrefixSuggestion[]>();

interface RawDirectPrefixResponse {
  query?: {
    pages?: Record<
      string,
      {
        pageid: number;
        title: string;
        index?: number;
        description?: string;
        thumbnail?: { source: string; width: number; height: number };
      }
    >;
  };
}

interface SearchAutocompleteProps {
  inputId: string;
  placeholder?: string;
  variant?: "header" | "hero" | "panel";
  onNavigate?: () => void;
  className?: string;
}

/** Offers live Wikipedia suggestions and submits full-text searches. */
export function SearchAutocomplete({
  inputId,
  placeholder = "Search any Wikipedia article...",
  variant = "header",
  onNavigate,
  className = "",
}: SearchAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<WikiPrefixSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const latestQuery = useRef("");
  const showSuggestions = useRef(false);
  const listboxId = useId();
  const searchTerm = query.trim();

  useEffect(() => {
    function handleOutside(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        showSuggestions.current = false;
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  useEffect(() => {
    if (searchTerm.length < 2) {
      return;
    }

    const cacheKey = searchTerm.toLowerCase();
    if (suggestCache.has(cacheKey)) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          action: "query",
          generator: "prefixsearch",
          gpssearch: searchTerm,
          gpslimit: "8",
          prop: "pageimages|description",
          piprop: "thumbnail",
          pithumbsize: "120",
          format: "json",
          origin: "*",
          utf8: "1",
        });
        const res = await fetch(
          `https://${siteConfig.wikiLang}.wikipedia.org/w/api.php?${params.toString()}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as RawDirectPrefixResponse;
        if (controller.signal.aborted || latestQuery.current !== searchTerm) return;
        const items: WikiPrefixSuggestion[] = Object.values(data.query?.pages ?? {})
          .sort((a, b) => (a.index ?? 999) - (b.index ?? 999))
          .map((p) => ({
            pageid: p.pageid,
            title: p.title,
            description: p.description ?? null,
            thumbnail: p.thumbnail ?? null,
          }));
        suggestCache.set(cacheKey, items);
        setSuggestions(items);
        setOpen(showSuggestions.current && items.length > 0);
        setActiveIndex(-1);
      } catch {
        // Full-text search remains available if suggestions fail.
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm]);

  function navigateToTitle(title: string) {
    latestQuery.current = "";
    showSuggestions.current = false;
    setQuery("");
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    onNavigate?.();
    router.push(getWikiHref(title));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (open && activeIndex >= 0 && suggestions[activeIndex]) {
      navigateToTitle(suggestions[activeIndex].title);
      return;
    }
    navigateToResults();
  }

  function navigateToResults() {
    if (!searchTerm) return;
    showSuggestions.current = false;
    setOpen(false);
    setActiveIndex(-1);
    onNavigate?.();
    router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      if (open) e.preventDefault();
      showSuggestions.current = false;
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!open || suggestions.length === 0) return;

    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const nextIndex = e.key === "ArrowDown"
      ? (activeIndex + 1) % suggestions.length
      : activeIndex <= 0 ? suggestions.length - 1 : activeIndex - 1;
    setActiveIndex(nextIndex);
    document.getElementById(`${listboxId}-opt-${nextIndex}`)?.scrollIntoView({ block: "nearest" });
  }

  const isHero = variant === "hero";

  return (
    <div ref={containerRef} className={`relative text-left ${className}`}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search Wikipedia"
        className={
          isHero
            ? "flex items-center gap-1 rounded-2xl border border-vice-lavender/30 bg-vice-navy/95 p-1.5 shadow-card backdrop-blur-md transition-colors focus-within:border-vice-pink sm:gap-2 sm:rounded-full sm:p-2"
            : "flex min-h-11 w-full overflow-hidden rounded-full border border-vice-lavender/20 bg-vice-navy/80 transition-colors focus-within:border-vice-pink"
        }
      >
        <label htmlFor={inputId} className="sr-only">
          {placeholder}
        </label>
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={
            open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            const trimmed = val.trim();
            showSuggestions.current = true;
            if (trimmed === latestQuery.current) return;
            latestQuery.current = trimmed;
            const cached = suggestCache.get(trimmed.toLowerCase()) ?? [];
            setSuggestions(cached);
            setOpen(cached.length > 0);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            showSuggestions.current = true;
            if (suggestions.length > 0) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={
            isHero
              ? "min-w-0 flex-1 bg-transparent px-3 py-3 text-base text-vice-lavender placeholder:text-vice-lavender-muted focus:outline-none sm:px-5"
              : "min-w-0 flex-1 bg-transparent px-4 py-2 text-base text-vice-lavender placeholder:text-vice-lavender-muted focus:outline-none lg:text-sm"
          }
        />
        <button
          type="submit"
          className={
            isHero
              ? "min-h-11 shrink-0 cursor-pointer rounded-full bg-vice-pink px-4 text-sm font-bold text-vice-navy transition-colors hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-lavender sm:px-6"
              : "cursor-pointer rounded-r-full border-l border-vice-lavender/12 px-4 py-2 text-sm font-semibold text-vice-pink transition-colors hover:bg-vice-pink hover:text-vice-navy focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vice-pink"
          }
        >
          {isHero ? "Search" : "Go"}
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div className={`search-suggestions z-50 mt-2 overflow-hidden rounded-2xl border border-vice-lavender/15 shadow-card ${variant === "panel" ? "" : "absolute inset-x-0"}`}>
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Article suggestions"
            className="vice-scrollbar max-h-[min(20rem,42dvh)] space-y-1 overflow-y-auto overscroll-contain p-1.5 sm:p-2"
          >
            {suggestions.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li
                  key={item.pageid}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isActive}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => navigateToTitle(item.title)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border px-2.5 py-2 text-left transition-colors sm:px-3 ${
                      isActive
                        ? "border-vice-pink/30 bg-vice-pink/12"
                        : "border-transparent hover:bg-vice-lavender/8"
                    }`}
                  >
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail.source}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                        className="h-10 w-10 shrink-0 rounded-lg bg-vice-navy object-cover"
                      />
                    ) : (
                      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-vice-lavender/10 font-semibold text-vice-pink">
                        {Array.from(item.title)[0]?.toUpperCase()}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${isActive ? "text-vice-pink" : "text-vice-lavender"}`}>
                        {item.title}
                      </p>
                      {item.description && (
                        <p className="mt-0.5 truncate text-xs text-vice-lavender-muted sm:text-[13px]">
                          {item.description}
                        </p>
                      )}
                    </div>

                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={navigateToResults}
            className="flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-2 border-t border-vice-lavender/10 px-4 py-2 text-left text-sm font-semibold text-vice-pink hover:bg-vice-pink/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vice-pink"
          >
            <span className="shrink-0">View all results for</span>
            <span className="truncate text-vice-lavender">&ldquo;{searchTerm}&rdquo;</span>
          </button>
        </div>
      )}
    </div>
  );
}
