<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# GTApedia — AI Agent Guide

This document is the canonical reference for any AI coding agent working on **GTApedia**. Read this before modifying any file.

---

## 1. Project Overview

**GTApedia** is a live, database-free Wikipedia reader styled with a **GTA 6 / Vice City & Leonida** aesthetic.

- **Scope**: Any English Wikipedia article can be searched, opened, and read live via Wikipedia's REST v1 and Action APIs. The homepage prioritizes Grand Theft Auto, Rockstar Games, and GTA 6 content, while giving full access to all of Wikipedia.
- **Core Priority**: Reading comfort and visual polish win over theme gimmicks whenever they conflict (article prose must maintain >= 4.5:1 contrast, comfortable line-height, and clean typography).
- **Audio/Widget Rule**: Do **not** build a radio or audio feature unless explicitly requested. Keep extra bottom padding in `src/components/Footer.tsx` (`pb-20 sm:pb-14`) to leave room for a future fixed bottom-right widget.

---

## 2. Package Manager, Commands & Code Standards

- **Package Manager**: Always use `pnpm`. Never use `npm` or `yarn`, and never create `package-lock.json` or `yarn.lock`.
- **TypeScript**: Strict mode (`strict: true`). Never use `any`.
- **Component Structure**: Keep components small, focused, and in separate files under `src/components/`.
- **Comments & Docstrings**: Add concise docstrings to exported functions/components; preserve existing comments unless directly changing that behavior.

### Standard Verification Pipeline
Run these after every non-trivial change and before reporting completion:
```powershell
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```
*(Note: On Windows PowerShell, chain commands with `; if ($LASTEXITCODE -eq 0) { ... }` instead of `&&` if using PowerShell 5.1.)*

---

## 3. Next.js 16 & Critical Gotchas in This Repo

This project runs **Next.js 16** with `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`. Keep these rules in mind:

1. **`<Suspense>` for Dynamic Data**:
   - Accessing `params`, `searchParams`, `connection()`, `cookies()`, `headers()`, or `new Date()` outside `<Suspense>` will fail `pnpm build` prerendering.
   - Always pass `params` or `searchParams` into an inner async Server Component wrapped in `<Suspense fallback={...}>` (see `src/app/wiki/[title]/page.tsx` and `src/app/search/page.tsx`).
   - In `src/app/page.tsx`, `await connection()` is called inside `HomepageFeed` (inside `<Suspense>`) before `getFeatured()` (which uses `new Date()`).
2. **Client Hooks & `usePathname()`**:
   - Avoid `usePathname()` or `useSearchParams()` in global layout components (like `Header.tsx`) outside `<Suspense>`, or `next build` will fail prerendering on other routes. Use `window.location` inside event handlers if needed.
3. **`Math.random()` in Client Components**:
   - Never call `Math.random()` during initial render (`useState(() => Math.random())`) in prerendered Client Components; defer randomness to `useEffect` or event handlers.
4. **Sticky Positioning (`overflow-x: clip`)**:
   - `src/app/globals.css` uses `overflow-x: clip` (NOT `hidden`) on `body` so `position: sticky` on the article Mini-Map TOC works properly. Never change `body` back to `overflow-x: hidden`.
5. **Smooth Scroll Warning**:
   - `<html>` in `src/app/layout.tsx` includes `data-scroll-behavior="smooth"` to satisfy Next.js 16 route-transition scroll behavior.
6. **Wikimedia Image Rate Limits (`429`)**:
   - `next.config.ts` allows `upload.wikimedia.org` and `thumb.wikimedia.org` in `images.remotePatterns`.
   - Always pass `unoptimized` on Wikimedia `<Image>` components so Next.js's `/_next/image` proxy does not burst-request Wikimedia and trigger HTTP `429` errors.
7. **>2MB Wikipedia HTML Cache Limit**:
   - Next.js's data cache throws if a fetched response exceeds 2MB (`2,097,152` bytes), which happens on huge articles like `World_War_II`.
   - `getArticleHtml` in `src/lib/wiki.ts` catches `2MB` cache errors and automatically retries with `cache: "no-store"`. Preserve this fallback.
8. **ESLint `react-hooks/set-state-in-effect`**:
   - React 19 ESLint rules forbid synchronous `setState` inside `useEffect` bodies. Reset derived state in event handlers (`onChange`) rather than `useEffect`.

---

## 4. Architecture & File Map

### Configuration & Data
- `src/config/site.ts`: **Single source of truth** for site name (`GTApedia`), URL (`https://gtapedia.us.ci`), tagline (`"Every article. Los Santos style."`), contact email (`contact@gtapedia.us.ci`), `wikiLang` (`"en"`), disclaimer, CC BY-SA 4.0 attribution, `userAgent`, and `navLinks`. Changing site branding/email/language must only require editing this file.
- `src/data/gta-hub.ts`: 52 verified GTA & Rockstar Wikipedia titles grouped into 5 categories (`GTA 6 Spotlight`, `Games`, `Characters & Voice Cast`, `Cities & Inspirations`, `Studio & Culture`).
- `src/data/loading-tips.ts`: 15 original GTApedia tips shown on loading screens.

### Wikipedia API & Cleaning (`src/lib/`)
- `src/lib/wiki.ts`:
  - `getSummary(title)`: REST v1 summary (`revalidate: 86400`, React `cache()`). Normalizes `_` to spaces in titles.
  - `getBatchSummaries(titles)`: Action API batch query (50 titles/request, `pilicense: "any"` so fair-use game covers & portraits are included).
  - `getArticleHtml(title)`: REST v1 Parsoid HTML (`revalidate: 86400` with `>2MB` `no-store` fallback, React `cache()`). Resolves canonical title from `<link rel="canonical">`.
  - `searchWiki(query, limit, offset)`: Action API full-text search (`no-store`).
  - `prefixSearch(query, limit)`: Action API prefix search with thumbnails & descriptions (`no-store`).
  - `getRandomSummary()`: REST random summary (`no-store`).
  - `getFeatured(date)`: REST featured feed (`revalidate: 3600`) with safe empty fallback and re-indexed Most Read ranks (`1..N`).
  - `getWikiHref(title)`: Builds `/wiki/<encoded_title>`.
- `src/lib/wiki-cleaner.ts`:
  - Uses `cheerio` to strip scripts, styles, `.mw-editsection`, `sup.reference`, `.navbox`, `.ambox`, `.metadata`, `.noprint`, `.navbar` (`v • t • e`), and empty sections.
  - Rewrites internal links to `/wiki/[title]`, external links to `target="_blank" rel="noopener noreferrer"`, and collects `File:` image credits.
  - Extracts the first `.infobox` into `infoboxHtml` (with `loading="eager"` images).
  - Wraps top-level tables in `.wiki-table-wrap` (avoiding nested-table double wrapping).
  - Splits content into `leadHtml` + collapsible `sections[]` (main sections `defaultOpen: true`; `References`, `Notes`, `External links`, `Further reading`, `See also`, etc. `defaultOpen: false`).

### Routes (`src/app/`)
- `src/app/layout.tsx`: Root layout, fonts (`Oswald`, `Inter`, `SignPainter`), `metadataBase`, Open Graph & Twitter metadata, `Header`, `Footer`, skip-to-content link.
- `src/app/template.tsx`: Quick `0.18s` fade transition respecting `prefers-reduced-motion`.
- `src/app/page.tsx`: Homepage (Hero + GTA 6 Spotlight + GTA Hub + Explore All of Wikipedia).
- `src/app/wiki/[title]/page.tsx`: Full Wikipedia article reader (2-column layout: sticky `260px` Mini-Map TOC + cream reading card with right-floated Quick Stats infobox, disambiguation/redirect/missing-page handling, CC BY-SA 4.0 attribution footer, `generateMetadata`).
- `src/app/wiki/[title]/loading.tsx`: GTA loading screen during article transitions.
- `src/app/search/page.tsx`: Full search results page with `SearchResultsClient` (**Load More**, empty state, error state).
- `src/app/random/page.tsx`: Renders `RandomPicker` (5-second Vice City Intel Roulette).
- `src/app/about/page.tsx`: Project info, disclaimer, attribution, and contact email.
- `src/app/not-found.tsx`: 5-star wanted-level 404 page with **"Back to the city"** CTA.
- `src/app/api/suggest/route.ts` & `src/app/api/search/route.ts`: Server endpoints for search & suggestions.
- `src/app/robots.ts` & `src/app/sitemap.ts`: SEO `robots.txt` and `sitemap.xml` covering all 52 GTA Hub pages.

### Brand Assets & Fonts
- `public/brand/`:
  - `logo.png`: Main white-outlined GTApedia wordmark (rendered by `src/components/Logo.tsx`).
  - `logo-mono.png`: Monochrome 3D white/black wordmark.
  - `vi-badge.png`: `VI` sunset palm badge (used beside GTA 6 Spotlight).
  - `hero-banner.png`: Vice City waterfront banner (used for OG/Twitter share image and `/random` backdrop).
- `src/app/favicon.ico`: Custom GTApedia favicon.
- `src/fonts/`: Local GTA font files (`signpainter.ttf` active via `next/font/local`, plus `pricedown.otf`, `chalet-comprime.ttf`, `chalet-london.otf` stored if needed).

---

## 5. Design System & Styling (`src/app/globals.css`)

All colors, shadows, and font tokens live in `src/app/globals.css` (`:root` + `@theme inline`). **Never hardcode hex colors inside components.**

- **GTA VI Sunset Palette**:
  - Deep Violet: `#3B146B` (`--color-deep-violet`)
  - Purple: `#7B208F` (`--color-purple`)
  - Magenta: `#C9349B` (`--color-magenta`)
  - Coral Pink: `#F35A78` (`--color-pink`)
  - Coral: `#F87572` (`--color-coral`)
  - Orange: `#FF9B55` (`--color-orange`)
  - Warm Yellow: `#FFB456` (`--color-yellow`)
  - Dark Base: `#18072E` (`--color-navy`)
  - Cream Reading Surface: `#FFF4E0` (`--color-cream`) with `#18072E` ink (`--color-ink`)
- **Typography**:
  - `font-display`: `Oswald` (`500`, `600`, `700`) for headings and mission banners.
  - `font-sans` / `font-menu`: `Inter` for menus, UI controls, and comfortable long-form reading (`17px–18px`).
  - `font-script`: `SignPainter` (`signpainter.ttf`) for Vice City / Leonida eyebrow labels.

---

## 6. Key UX Behaviors to Preserve

1. **Client-side SPA Navigation in Articles**:
   - `ArticleBody.tsx` and `WikiLinkWrapper.tsx` intercept clicks on internal `/wiki/...` links via `router.push(href)` so navigating between articles does not trigger full browser reloads.
   - Scroll-to-top happens on mount in `ArticleBody.tsx` (only when `!window.location.hash`), NOT before `router.push`, so the previous page never jumps before the next article loads.
2. **Collapsible Sections & Float Wrapping**:
   - `<h2>` mission banners in `ArticleBody.tsx` use `overflow-hidden` so they wrap cleanly beside the right-floated Quick Stats infobox instead of being pushed below it.
   - Clicking a Mini-Map TOC link automatically expands the target collapsed section and scrolls to it.
3. **Random Roulette (`/random`)**:
   - Links to `/random` use native `<a href="/random">` to bypass Next.js Client Router Cache so every click starts a fresh 5-second countdown and fetches 5 random titles (`rnlimit=5`, `maxage=0`, `smaxage=0`, unique `cb`).
4. **Search Autocomplete (`SearchAutocomplete.tsx`)**:
   - Queries Wikipedia's Action API directly via CORS (`origin=*`) with `120ms` debounce and an in-memory `Map` cache, supports `ArrowUp` / `ArrowDown` / `Enter` / `Escape`, and clears `query` when selecting a suggestion.
