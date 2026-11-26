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
  variant?: "header" | "hero";
  onNavigate?: () => void;
  className?: string;
}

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
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    if (suggestCache.has(cacheKey)) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          action: "query",
          generator: "prefixsearch",
          gpssearch: trimmed,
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
        setOpen(items.length > 0);
        setActiveIndex(-1);
      } catch {
        // Ignore aborted requests
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function navigateToTitle(title: string) {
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
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!open || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    }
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
            ? "flex flex-col gap-2 rounded-2xl border-2 border-vice-cream/25 bg-vice-navy/90 p-2 shadow-card backdrop-blur-md sm:flex-row sm:items-center focus-within:border-vice-pink focus-within:shadow-neon-pink transition-all"
            : "flex w-full overflow-hidden rounded-full border border-vice-border bg-vice-navy-elevated/85 focus-within:border-vice-pink focus-within:shadow-neon-pink transition-all"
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
          aria-controls={listboxId}
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            const trimmed = val.trim();
            if (trimmed.length < 2) {
              setSuggestions([]);
              setOpen(false);
              setActiveIndex(-1);
              return;
            }
            const cached = suggestCache.get(trimmed.toLowerCase());
            if (cached) {
              setSuggestions(cached);
              setOpen(cached.length > 0);
              setActiveIndex(-1);
            }
          }}
          onFocus={() => {
            if (suggestions.length > 0) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={
            isHero
              ? "w-full bg-transparent px-4 py-3 text-base text-vice-cream placeholder:text-vice-cream/60 focus:outline-none sm:text-lg"
              : "w-full bg-transparent px-3.5 py-1.5 text-sm text-vice-cream placeholder:text-vice-cream/55 focus:outline-none"
          }
        />
        <button
          type="submit"
          className={
            isHero
              ? "shrink-0 rounded-xl bg-sunset-gradient px-7 py-3 font-display text-2xl tracking-wider text-vice-cream uppercase shadow-neon-pink transition-transform hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-cyan cursor-pointer"
              : "rounded-r-full bg-vice-cream/10 px-4 py-1.5 font-menu text-xs font-semibold tracking-wider text-vice-cream uppercase transition-colors hover:bg-vice-pink hover:text-vice-navy focus-visible:outline-2 focus-visible:outline-vice-cyan cursor-pointer"
          }
        >
          {loading ? "..." : isHero ? "Search" : "Go"}
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Article suggestions"
          className="vice-scrollbar absolute right-0 left-0 z-50 mt-2 max-h-[26rem] overflow-y-auto divide-y divide-vice-purple/30 rounded-2xl border-2 border-vice-purple bg-vice-navy/95 shadow-[0_18px_45px_rgba(24,7,46,0.9)] backdrop-blur-xl"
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
                  onMouseDown={(e) => {
                    e.preventDefault();
                    navigateToTitle(item.title);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-vice-pink/25 text-vice-cream"
                      : "text-vice-cream/90 hover:bg-vice-purple/35"
                  }`}
                >
                  {item.thumbnail ? (
                    <Image
                      src={item.thumbnail.source}
                      alt={item.title}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-11 w-11 shrink-0 rounded-lg border border-vice-purple/60 bg-vice-navy-elevated object-cover"
                    />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-vice-purple/60 bg-vice-navy-elevated font-display text-base text-vice-yellow">
                      W
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-vice-cream sm:text-base">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 truncate text-xs text-vice-cream/70 sm:text-[13px]">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <span
                    aria-hidden="true"
                    className={`shrink-0 text-sm font-bold transition-transform ${
                      isActive ? "translate-x-0.5 text-vice-yellow" : "text-vice-cream/35"
                    }`}
                  >
                    &rarr;
                  </span>
                </button>
              </li>
            );
          })}
          <li className="bg-vice-navy-elevated/80 px-4 py-2.5 text-xs text-vice-yellow">
            Press <kbd className="rounded bg-vice-navy px-1.5 py-0.5 font-mono">Enter</kbd> to
            search all results for &ldquo;{query.trim()}&rdquo;
          </li>
        </ul>
      )}
    </div>
  );
}
