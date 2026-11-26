import { cache } from "react";
import { siteConfig } from "@/config/site";

export type WikiErrorCode =
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "NETWORK_ERROR"
  | "INVALID_INPUT";

export interface WikiError {
  code: WikiErrorCode;
  status?: number;
  message: string;
}

export type WikiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: WikiError };

export type WikiPageType = "standard" | "disambiguation" | "missing" | "other";

export interface WikiThumbnail {
  source: string;
  width: number;
  height: number;
}

export interface WikiSummary {
  title: string;
  displayTitle: string;
  description: string | null;
  extract: string;
  thumbnail: WikiThumbnail | null;
  originalImage: WikiThumbnail | null;
  canonicalUrl: string;
  pageType: WikiPageType;
}

export interface WikiArticleHtml {
  title: string;
  canonicalTitle: string;
  canonicalUrl: string;
  html: string;
}

export interface WikiSearchItem {
  pageid: number;
  title: string;
  snippet: string;
  wordcount: number;
  timestamp: string;
}

export interface WikiSearchResponse {
  query: string;
  totalHits: number;
  nextOffset: number | null;
  results: WikiSearchItem[];
}

export interface WikiPrefixSuggestion {
  pageid: number;
  title: string;
  description: string | null;
  thumbnail: WikiThumbnail | null;
}

export interface WikiFeaturedArticle {
  title: string;
  displayTitle: string;
  description: string | null;
  extract: string;
  thumbnail: WikiThumbnail | null;
  canonicalUrl: string;
}

export interface WikiMostReadItem {
  title: string;
  displayTitle: string;
  description: string | null;
  extract: string;
  thumbnail: WikiThumbnail | null;
  views: number;
  rank: number;
}

export interface WikiOnThisDayItem {
  year: number;
  text: string;
  pages: WikiFeaturedArticle[];
}

export interface WikiFeaturedFeed {
  date: string;
  tfa: WikiFeaturedArticle | null;
  mostRead: WikiMostReadItem[];
  onThisDay: WikiOnThisDayItem[];
}

const REVALIDATE_ARTICLE_SECONDS = 60 * 60 * 24; // 24 hours
const REVALIDATE_FEATURED_SECONDS = 60 * 60; // 1 hour

function getRestBaseUrl(): string {
  return `https://${siteConfig.wikiLang}.wikipedia.org/api/rest_v1`;
}

function getActionApiUrl(): string {
  return `https://${siteConfig.wikiLang}.wikipedia.org/w/api.php`;
}

function getDefaultHeaders(accept = "application/json"): HeadersInit {
  return {
    "User-Agent": siteConfig.userAgent,
    "Api-User-Agent": siteConfig.userAgent,
    Accept: accept,
  };
}

function encodeWikiTitle(title: string): string {
  return encodeURIComponent(title.trim().replace(/\s+/g, "_"));
}

/**
 * Builds an internal GTApedia article route path for any Wikipedia title.
 */
export function getWikiHref(title: string): string {
  return `/wiki/${encodeWikiTitle(title)}`;
}

function mapHttpError(status: number, context: string): WikiError {
  if (status === 404) {
    return {
      code: "NOT_FOUND",
      status,
      message: `${context} was not found on Wikipedia.`,
    };
  }
  if (status === 429) {
    return {
      code: "RATE_LIMITED",
      status,
      message: "Wikipedia API rate limit reached. Please try again shortly.",
    };
  }
  return {
    code: "UPSTREAM_ERROR",
    status,
    message: `Wikipedia API returned HTTP ${status} for ${context}.`,
  };
}

interface RawRestSummary {
  type?: string;
  title?: string;
  displaytitle?: string;
  description?: string;
  extract?: string;
  thumbnail?: WikiThumbnail;
  originalimage?: WikiThumbnail;
  content_urls?: {
    desktop?: {
      page?: string;
    };
  };
}

function normalizePageType(rawType?: string): WikiPageType {
  if (rawType === "standard") return "standard";
  if (rawType === "disambiguation") return "disambiguation";
  if (rawType === "no-extract" || rawType === "missing") return "missing";
  return "other";
}

function mapRestSummary(raw: RawRestSummary, fallbackTitle = ""): WikiSummary {
  const rawTitle = raw.title ?? fallbackTitle;
  const title = rawTitle.replace(/_/g, " ");
  const canonicalUrl =
    raw.content_urls?.desktop?.page ??
    `https://${siteConfig.wikiLang}.wikipedia.org/wiki/${encodeWikiTitle(rawTitle)}`;

  return {
    title,
    displayTitle: raw.displaytitle ? raw.displaytitle.replace(/_/g, " ") : title,
    description: raw.description ?? null,
    extract: raw.extract ?? "",
    thumbnail: raw.thumbnail ?? null,
    originalImage: raw.originalimage ?? null,
    canonicalUrl,
    pageType: normalizePageType(raw.type),
  };
}

/**
 * Fetches a Wikipedia article summary via the REST v1 summary endpoint.
 * Cached for 24 hours and deduplicated per-request via React cache().
 */
export const getSummary = cache(async function getSummary(
  title: string
): Promise<WikiResult<WikiSummary>> {
  const trimmed = title.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { code: "INVALID_INPUT", message: "Article title cannot be empty." },
    };
  }

  const url = `${getRestBaseUrl()}/page/summary/${encodeWikiTitle(trimmed)}`;
  try {
    const res = await fetch(url, {
      headers: getDefaultHeaders("application/json"),
      next: { revalidate: REVALIDATE_ARTICLE_SECONDS },
    });

    if (!res.ok) {
      return { ok: false, error: mapHttpError(res.status, `article "${trimmed}"`) };
    }

    const data = (await res.json()) as RawRestSummary;
    return { ok: true, data: mapRestSummary(data, trimmed) };
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Failed to fetch Wikipedia summary.",
      },
    };
  }
});

interface RawBatchQueryResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Record<
      string,
      {
        pageid?: number;
        title?: string;
        missing?: boolean;
        description?: string;
        thumbnail?: WikiThumbnail;
      }
    >;
  };
}

/**
 * Fetches lightweight summaries (title, description, thumbnail) for up to 50 titles
 * per single Action API request—orders of magnitude faster than 50 individual REST calls.
 */
export async function getBatchSummaries(
  titles: string[]
): Promise<Record<string, WikiSummary>> {
  const result: Record<string, WikiSummary> = {};
  const chunkSize = 50;

  for (let i = 0; i < titles.length; i += chunkSize) {
    const chunk = titles.slice(i, i + chunkSize);
    const params = new URLSearchParams({
      action: "query",
      titles: chunk.join("|"),
      prop: "pageimages|description",
      piprop: "thumbnail",
      pilicense: "any",
      pithumbsize: "400",
      redirects: "1",
      format: "json",
      utf8: "1",
    });

    try {
      const res = await fetch(`${getActionApiUrl()}?${params.toString()}`, {
        headers: getDefaultHeaders("application/json"),
        next: { revalidate: REVALIDATE_ARTICLE_SECONDS },
      });
      if (!res.ok) continue;

      const json = (await res.json()) as RawBatchQueryResponse;
      const normMap = new Map<string, string>();
      for (const n of json.query?.normalized ?? []) {
        normMap.set(n.from, n.to);
      }
      const redirMap = new Map<string, string>();
      for (const r of json.query?.redirects ?? []) {
        redirMap.set(r.from, r.to);
      }

      const byTitle = new Map<string, WikiSummary>();
      for (const page of Object.values(json.query?.pages ?? {})) {
        if (!page.title || page.missing) continue;
        byTitle.set(page.title, {
          title: page.title,
          displayTitle: page.title,
          description: page.description ?? null,
          extract: "",
          thumbnail: page.thumbnail ?? null,
          originalImage: null,
          canonicalUrl: `https://${siteConfig.wikiLang}.wikipedia.org/wiki/${encodeWikiTitle(page.title)}`,
          pageType: "standard",
        });
      }

      for (const requested of chunk) {
        const normalized = normMap.get(requested) ?? requested;
        const resolved = redirMap.get(normalized) ?? normalized;
        const match = byTitle.get(resolved) ?? byTitle.get(normalized);
        if (match) {
          result[requested] = match;
        }
      }
    } catch {
      // Skip failed chunk gracefully
    }
  }

  return result;
}

/**
 * Fetches full Parsoid HTML for a Wikipedia article, following redirects and resolving
 * the canonical title. Cached for 24 hours (with >2MB fallback) and deduplicated via cache().
 */
export const getArticleHtml = cache(async function getArticleHtml(
  title: string
): Promise<WikiResult<WikiArticleHtml>> {
  const trimmed = title.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { code: "INVALID_INPUT", message: "Article title cannot be empty." },
    };
  }

  const url = `${getRestBaseUrl()}/page/html/${encodeWikiTitle(trimmed)}`;
  try {
    let res: Response;
    try {
      res = await fetch(url, {
        headers: getDefaultHeaders("text/html; charset=utf-8"),
        redirect: "follow",
        next: { revalidate: REVALIDATE_ARTICLE_SECONDS },
      });
    } catch (cacheErr) {
      // Next.js data cache rejects responses > 2MB (e.g. World War II); fall back to uncached fetch
      if (cacheErr instanceof Error && cacheErr.message.includes("2MB")) {
        res = await fetch(url, {
          headers: getDefaultHeaders("text/html; charset=utf-8"),
          redirect: "follow",
          cache: "no-store",
        });
      } else {
        throw cacheErr;
      }
    }

    if (!res.ok) {
      return { ok: false, error: mapHttpError(res.status, `article "${trimmed}"`) };
    }

    const html = await res.text();
    const canonicalMatch = html.match(
      /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i
    );
    const canonicalUrl =
      canonicalMatch?.[1] ??
      `https://${siteConfig.wikiLang}.wikipedia.org/wiki/${encodeWikiTitle(trimmed)}`;

    let canonicalTitle = trimmed;
    try {
      const parsed = new URL(canonicalUrl);
      const wikiPrefix = "/wiki/";
      if (parsed.pathname.startsWith(wikiPrefix)) {
        canonicalTitle = decodeURIComponent(
          parsed.pathname.slice(wikiPrefix.length)
        ).replace(/_/g, " ");
      }
    } catch {
      // Fallback to requested title if canonical URL is malformed
    }

    return {
      ok: true,
      data: {
        title: trimmed,
        canonicalTitle,
        canonicalUrl,
        html,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Failed to fetch article HTML.",
      },
    };
  }
});

interface RawSearchApiResponse {
  continue?: {
    sroffset?: number;
  };
  query?: {
    searchinfo?: {
      totalhits?: number;
    };
    search?: Array<{
      pageid: number;
      title: string;
      snippet: string;
      wordcount: number;
      timestamp: string;
    }>;
  };
}

/**
 * Full-text search across all of Wikipedia via the Action API. Never cached.
 */
export async function searchWiki(
  query: string,
  limit = 20,
  offset = 0
): Promise<WikiResult<WikiSearchResponse>> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { code: "INVALID_INPUT", message: "Search query cannot be empty." },
    };
  }

  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: trimmed,
    srlimit: String(Math.min(Math.max(limit, 1), 50)),
    sroffset: String(Math.max(offset, 0)),
    srprop: "snippet|wordcount|timestamp",
    format: "json",
    utf8: "1",
  });

  try {
    const res = await fetch(`${getActionApiUrl()}?${params.toString()}`, {
      headers: getDefaultHeaders("application/json"),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: mapHttpError(res.status, `search "${trimmed}"`) };
    }

    const json = (await res.json()) as RawSearchApiResponse;
    const results = json.query?.search ?? [];
    const totalHits = json.query?.searchinfo?.totalhits ?? results.length;
    const nextOffset = json.continue?.sroffset ?? null;

    return {
      ok: true,
      data: {
        query: trimmed,
        totalHits,
        nextOffset,
        results,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Search request failed.",
      },
    };
  }
}

interface RawPrefixSearchResponse {
  query?: {
    pages?: Record<
      string,
      {
        pageid: number;
        title: string;
        index?: number;
        description?: string;
        thumbnail?: WikiThumbnail;
      }
    >;
  };
}

/**
 * Fast prefix autocomplete suggestions with thumbnails and short descriptions.
 * Never cached.
 */
export async function prefixSearch(
  query: string,
  limit = 8
): Promise<WikiResult<WikiPrefixSuggestion[]>> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { ok: true, data: [] };
  }

  const params = new URLSearchParams({
    action: "query",
    generator: "prefixsearch",
    gpssearch: trimmed,
    gpslimit: String(Math.min(Math.max(limit, 1), 15)),
    prop: "pageimages|description",
    piprop: "thumbnail",
    pithumbsize: "120",
    format: "json",
    utf8: "1",
  });

  try {
    const res = await fetch(`${getActionApiUrl()}?${params.toString()}`, {
      headers: getDefaultHeaders("application/json"),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: mapHttpError(res.status, `prefix search "${trimmed}"`) };
    }

    const json = (await res.json()) as RawPrefixSearchResponse;
    const pages = Object.values(json.query?.pages ?? {}).sort(
      (a, b) => (a.index ?? 999) - (b.index ?? 999)
    );

    return {
      ok: true,
      data: pages.map((p) => ({
        pageid: p.pageid,
        title: p.title,
        description: p.description ?? null,
        thumbnail: p.thumbnail ?? null,
      })),
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Autocomplete request failed.",
      },
    };
  }
}

/**
 * Fetches a random Wikipedia article summary. Never cached.
 */
export async function getRandomSummary(): Promise<WikiResult<WikiSummary>> {
  const url = `${getRestBaseUrl()}/page/random/summary`;
  try {
    const res = await fetch(url, {
      headers: getDefaultHeaders("application/json"),
      redirect: "follow",
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: mapHttpError(res.status, "random article") };
    }

    const data = (await res.json()) as RawRestSummary;
    return { ok: true, data: mapRestSummary(data) };
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Failed to fetch random article.",
      },
    };
  }
}

interface RawFeaturedFeed {
  tfa?: RawRestSummary;
  mostread?: {
    articles?: Array<
      RawRestSummary & {
        views?: number;
        rank?: number;
      }
    >;
  };
  onthisday?: Array<{
    year?: number;
    text?: string;
    pages?: RawRestSummary[];
  }>;
}

function formatUtcDateParts(date: Date): { year: string; month: string; day: string; iso: string } {
  const year = String(date.getUTCFullYear());
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return { year, month, day, iso: `${year}-${month}-${day}` };
}

/**
 * Fetches Wikipedia's featured feed (Today's featured article, Most read, On this day).
 * Cached for 1 hour. Returns a safe empty fallback if upstream fails.
 */
export async function getFeatured(date: Date = new Date()): Promise<WikiFeaturedFeed> {
  const { year, month, day, iso } = formatUtcDateParts(date);
  const url = `${getRestBaseUrl()}/feed/featured/${year}/${month}/${day}`;

  try {
    const res = await fetch(url, {
      headers: getDefaultHeaders("application/json"),
      next: { revalidate: REVALIDATE_FEATURED_SECONDS },
    });

    if (!res.ok) {
      return { date: iso, tfa: null, mostRead: [], onThisDay: [] };
    }

    const raw = (await res.json()) as RawFeaturedFeed;

    const tfa = raw.tfa ? mapRestSummary(raw.tfa) : null;

    const mostRead: WikiMostReadItem[] = (raw.mostread?.articles ?? [])
      .filter((item) => item.title && item.title !== "Main_Page" && item.title !== "Special:Search")
      .slice(0, 8)
      .map((item, idx) => {
        const mapped = mapRestSummary(item);
        return {
          title: mapped.title,
          displayTitle: mapped.displayTitle,
          description: mapped.description,
          extract: mapped.extract,
          thumbnail: mapped.thumbnail,
          views: item.views ?? 0,
          rank: idx + 1,
        };
      });

    const onThisDay: WikiOnThisDayItem[] = (raw.onthisday ?? [])
      .filter((entry) => typeof entry.year === "number" && Boolean(entry.text))
      .slice(0, 5)
      .map((entry) => ({
        year: entry.year ?? 0,
        text: entry.text ?? "",
        pages: (entry.pages ?? []).slice(0, 2).map((p) => mapRestSummary(p)),
      }));

    return {
      date: iso,
      tfa,
      mostRead,
      onThisDay,
    };
  } catch {
    return { date: iso, tfa: null, mostRead: [], onThisDay: [] };
  }
}

