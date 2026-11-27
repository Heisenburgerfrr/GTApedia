import * as cheerio from "cheerio";
import { siteConfig } from "@/config/site";
import { getWikiHref } from "@/lib/wiki";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface ImageCredit {
  alt: string;
  fileUrl: string;
}

export interface ArticleSection {
  id: string;
  title: string;
  html: string;
  defaultOpen: boolean;
}

export interface CleanedArticle {
  leadFirstParaHtml: string;
  leadRestHtml: string;
  sections: ArticleSection[];
  infoboxHtml: string | null;
  toc: TocItem[];
  imageCredits: ImageCredit[];
}

const SKIP_NAMESPACES = [
  "Special:",
  "File:",
  "Image:",
  "Help:",
  "Category:",
  "Template:",
  "Template_talk:",
  "Wikipedia:",
  "Portal:",
  "Talk:",
  "User:",
  "Module:",
  "MediaWiki:",
];

const ALWAYS_COLLAPSED_TITLES = new Set([
  "references",
  "notes",
  "citations",
  "external links",
  "further reading",
  "see also",
  "sources",
  "bibliography",
  "works cited",
  "explanatory notes",
]);

function toAbsoluteUrl(raw: string): string {
  if (raw.startsWith("//")) return `https:${raw}`;
  if (raw.startsWith("/")) return `https://${siteConfig.wikiLang}.wikipedia.org${raw}`;
  return raw;
}

function slugifyId(text: string, used: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section";

  let candidate = base;
  let counter = 2;
  while (used.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  used.add(candidate);
  return candidate;
}

type CheerioSelection = ReturnType<cheerio.CheerioAPI>;

function rewriteLinks(
  $: cheerio.CheerioAPI,
  root: CheerioSelection,
  imageCredits: ImageCredit[]
) {
  root.find("a").each((_, el) => {
    const $a = $(el);
    const href = $a.attr("href");
    if (!href || href.startsWith("#")) return;

    let wikiTitle: string | null = null;

    if (href.startsWith("./")) {
      wikiTitle = href.slice(2);
    } else if (href.startsWith("/wiki/")) {
      wikiTitle = href.slice(6);
    } else {
      try {
        const parsed = new URL(toAbsoluteUrl(href));
        const expectedHost = `${siteConfig.wikiLang}.wikipedia.org`;
        if (parsed.hostname === expectedHost && parsed.pathname.startsWith("/wiki/")) {
          wikiTitle = parsed.pathname.slice(6) + parsed.hash;
        }
      } catch {
        // Leave non-URL hrefs alone
      }
    }

    if (wikiTitle !== null) {
      const [rawPage, hashPart] = wikiTitle.split("#");
      let decodedPage = rawPage;
      try {
        decodedPage = decodeURIComponent(rawPage);
      } catch {
        // Keep rawPage if malformed percent-encoding
      }

      if (decodedPage.startsWith("File:") || decodedPage.startsWith("Image:")) {
        const fileUrl = `https://${siteConfig.wikiLang}.wikipedia.org/wiki/${rawPage}`;
        $a.attr("href", fileUrl);
        $a.attr("target", "_blank");
        $a.attr("rel", "noopener noreferrer");
        const imgAlt = $a.find("img").attr("alt") || decodedPage.replace(/^File:/, "");
        if (imageCredits.length < 12) {
          imageCredits.push({ alt: imgAlt, fileUrl });
        }
        return;
      }

      if (SKIP_NAMESPACES.some((ns) => decodedPage.startsWith(ns))) {
        $a.attr(
          "href",
          `https://${siteConfig.wikiLang}.wikipedia.org/wiki/${rawPage}${hashPart ? `#${hashPart}` : ""}`
        );
        $a.attr("target", "_blank");
        $a.attr("rel", "noopener noreferrer");
        return;
      }

      const internalHref = `${getWikiHref(decodedPage)}${hashPart ? `#${hashPart}` : ""}`;
      $a.attr("href", internalHref);
      $a.removeAttr("target");
      $a.removeAttr("rel");
      return;
    }

    $a.attr("href", toAbsoluteUrl(href));
    $a.attr("target", "_blank");
    $a.attr("rel", "noopener noreferrer");
  });
}

function normalizeImages(
  $: cheerio.CheerioAPI,
  root: CheerioSelection,
  eager = false
) {
  root.find("img").each((_, el) => {
    const $img = $(el);
    const src = $img.attr("src") || $img.attr("data-src");
    if (src) {
      $img.attr("src", toAbsoluteUrl(src));
    }
    const srcset = $img.attr("srcset");
    if (srcset) {
      const fixed = srcset
        .split(",")
        .map((part) => {
          const trimmed = part.trim();
          const [url, descriptor] = trimmed.split(/\s+/);
          if (!url) return "";
          return descriptor ? `${toAbsoluteUrl(url)} ${descriptor}` : toAbsoluteUrl(url);
        })
        .filter(Boolean)
        .join(", ");
      $img.attr("srcset", fixed);
    }
    $img.attr("loading", eager ? "eager" : "lazy");
    $img.attr("decoding", "async");
    $img.removeAttr("style");
  });
}

/**
 * Cleans Wikipedia Parsoid HTML into safe, theme-compatible markup, extracts the
 * infobox as a stats card, splits into collapsible h2 sections, and builds a TOC.
 */
export function cleanArticleHtml(
  rawHtml: string,
  options: { isDisambiguation?: boolean } = {}
): CleanedArticle {
  const initial = cheerio.load(rawHtml);
  const bodyContent = initial("body").length > 0 ? initial("body").html() ?? "" : rawHtml;
  const $ = cheerio.load(`<div id="gtapedia-root">${bodyContent}</div>`);
  const $body = $("#gtapedia-root");

  $body
    .find(
      [
        "script",
        "style",
        "link",
        "meta",
        "noscript",
        ".mw-editsection",
        ".mw-editsection-like",
        ".navbox",
        ".vertical-navbox",
        ".sistersitebox",
        ".ambox",
        ".mbox-small",
        ".metadata",
        ".noprint",
        ".mw-empty-elt",
        ".shortdescription",
        ".navbar",
        ".mw-collapsible-toggle",
        "#toc",
        ".toc",
      ].join(", ")
    )
    .remove();

  if (!options.isDisambiguation) {
    $body.find(".hatnote, .dablink").remove();
  }

  // Parsoid can include the current article title in citation and return links.
  $body.find("sup.reference a, sup.mw-ref a, .mw-cite-backlink a, a.mw-cite-backlink").each((_, el) => {
    const href = $(el).attr("href");
    const fragment = href?.match(/#cite_(?:note|ref)-.+$/)?.[0];
    if (fragment) $(el).attr("href", fragment);
  });

  $body.find("*").each((_, el) => {
    const $el = $(el);
    $el.removeAttr("style");
    $el.removeAttr("bgcolor");
    $el.removeAttr("color");
    $el.removeAttr("width");
    // Parsoid's editing metadata is large and has no role in the reader.
    $el.removeAttr("data-mw");
    $el.removeAttr("data-parsoid");
  });

  const imageCredits: ImageCredit[] = [];

  // Extract first infobox as a dedicated stats card
  let infoboxHtml: string | null = null;
  const $infobox = $body.find(".infobox, .infobox_v2, table.vcard").first();
  if ($infobox.length > 0) {
    normalizeImages($, $infobox, true);
    rewriteLinks($, $infobox, imageCredits);
    infoboxHtml = $.html($infobox);
    $infobox.remove();
  }

  // Remove empty sections
  $body.find("section").each((_, sec) => {
    const $sec = $(sec);
    const clone = $sec.clone();
    clone.find("h1, h2, h3, h4, h5, h6").remove();
    const hasMedia = clone.find("img, table, ul, ol, dl, math, .mwe-math-element").length > 0;
    const text = clone.text().replace(/\s+/g, "").trim();
    if (!hasMedia && text.length === 0) {
      $sec.remove();
    }
  });

  // Wrap top-level tables only (avoid nested scrollbars inside tables)
  $body.find("table").each((_, table) => {
    const $table = $(table);
    if ($table.parents(".wiki-table-wrap").length > 0) return;
    $table.wrap('<div class="wiki-table-wrap"></div>');
  });

  normalizeImages($, $body, false);
  rewriteLinks($, $body, imageCredits);

  // Build TOC and split top-level Parsoid <section> elements into lead + collapsible h2 sections
  const toc: TocItem[] = [];
  const usedIds = new Set($body.find("[id]").map((_, el) => $(el).attr("id") ?? "").get());
  const sections: ArticleSection[] = [];
  const leadParts: string[] = [];

  $body.children().each((_, child) => {
    const $child = $(child);
    const $h2 = $child.is("section") ? $child.find("h2").first() : null;

    if ($h2 && $h2.length > 0) {
      const title = $h2.text().replace(/\s+/g, " ").trim();
      if (!title) return;
      const id = $h2.attr("id") || $child.attr("id") || slugifyId(title, usedIds);
      toc.push({ id, text: title, level: 2 });

      // Remove the h2 from the inner section HTML since ArticleBody renders the interactive banner
      $h2.remove();

      // Collect h3 headings inside this section for the TOC
      $child.find("h3").each((__, h3El) => {
        const $h3 = $(h3El);
        const h3Text = $h3.text().replace(/\s+/g, " ").trim();
        if (!h3Text) return;
        const h3Id = $h3.attr("id") || slugifyId(h3Text, usedIds);
        $h3.attr("id", h3Id);
        toc.push({ id: h3Id, text: h3Text, level: 3 });
      });

      const innerHtml = $child.html() ?? "";
      if (!innerHtml.trim()) return;

      const isAlwaysCollapsed = ALWAYS_COLLAPSED_TITLES.has(title.toLowerCase());
      const defaultOpen = !isAlwaysCollapsed;

      sections.push({
        id,
        title,
        html: innerHtml,
        defaultOpen,
      });
    } else {
      leadParts.push($.html($child));
    }
  });

  // Ensure the first <p> in lead appears first, then split into firstPara + rest
  const $lead = cheerio.load(`<div id="gtapedia-lead">${leadParts.join("\n")}</div>`);
  const $leadRoot = $lead("#gtapedia-lead");
  const $firstPara = $leadRoot.find("p").filter((_, el) => $lead(el).text().trim().length > 20).first();

  let leadFirstParaHtml = "";
  let leadRestHtml = "";

  if ($firstPara.length > 0) {
    leadFirstParaHtml = $lead.html($firstPara);
    $firstPara.remove();
    leadRestHtml = $leadRoot.html() ?? "";
  } else {
    leadFirstParaHtml = $leadRoot.html() ?? "";
  }

  return {
    leadFirstParaHtml,
    leadRestHtml,
    sections,
    infoboxHtml,
    toc,
    imageCredits,
  };
}
