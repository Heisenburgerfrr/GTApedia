<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# GTApedia agent guide

GTApedia is a database-free English Wikipedia reader with a Vice City and Leonida visual theme. The homepage highlights GTA and Rockstar topics. Search, Random, and the article reader cover English Wikipedia.

## Development

- Use pnpm and the version pinned in `package.json`. Keep `pnpm-lock.yaml` as the package manager lockfile.
- Keep TypeScript strict and avoid `any`. Put focused UI components in `src/components/` and document exported functions and components with concise docstrings.
- Read the relevant bundled Next.js guide before editing framework code. The project uses Next.js 16 App Router, Turbopack, Cache Components, and partial prefetching.
- Run the following commands after non-trivial application changes.

```powershell
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

## Architecture and hosting

- Keep live Wikipedia work in the browser. `HomepageFeed.tsx` adds summaries and the discovery feed to the prerendered homepage. It batches title lookups and briefly reuses in-flight or completed requests when the visitor returns.
- `src/app/wiki/[title]/page.tsx` builds lightweight page layouts and derives metadata from the title. `generateStaticParams` prerenders the supported curated slugs and skips titles containing colons for Windows build compatibility. Other titles resolve at request time. `ClientArticleReader.tsx` fetches summaries and article HTML directly, cleans article HTML in the browser, and retains a bounded set of recently loaded articles in memory.
- `SearchResultsClient.tsx`, `SearchAutocomplete.tsx`, and `RandomPicker.tsx` use Wikipedia's Action API directly with `origin=*`. The former search and suggestion proxy routes have been retired. Preserve this split when changing the data flow and keep timed ISR off the homepage and curated article layouts.
- `src/lib/wiki.ts` contains shared Wikipedia types, title and URL helpers, and the batched summary and featured feed requests used on the homepage. The reader uses `src/lib/wiki-cleaner.ts` to rewrite links, normalize images, collect credits, and split content into the lead, infobox, sections, and table of contents. Preserve inline citation links and wrap wide tables without nesting scroll wrappers.
- Keep dynamic route data inside the appropriate Suspense boundary. The article route resolves `params` in its inner server component. The search results use `useSearchParams()` under Suspense, and the pathname-dependent navigation is wrapped separately in `Header.tsx`.
- Defer timestamps and randomness used by client UI until effects or event handlers when they would make prerendering nondeterministic. Keep initial render stable and avoid synchronous state resets inside effects.
- `next.config.ts` serves pre-encoded brand images and Wikimedia thumbnails directly. Keep the image optimizer disabled and preserve the brand asset cache headers unless the image strategy changes.
- `vercel.json` contains the Vercel edge crawler deny rule. Keep its user-agent list aligned with `src/app/robots.ts` and keep `/robots.txt` reachable. `src/app/sitemap.ts` lists the homepage, About, and curated article URLs. Cloudflare settings live outside this repository.

## Routes and configuration

| Path | Responsibility |
| --- | --- |
| `src/config/site.ts` | Site name, URL, tagline, contact, Wikipedia language, navigation, and attribution |
| `src/data/gta-hub.ts` | Curated titles and homepage categories |
| `src/app/layout.tsx` and `src/app/template.tsx` | Global navigation, footer, fonts, metadata, analytics, and route transitions |
| `src/app/page.tsx` and `HomepageFeed.tsx` | Homepage hero, GTA VI Spotlight, GTA Hub, and Wikipedia discovery |
| `src/app/wiki/[title]/` | Article route and loading state |
| `ArticleReaderView.tsx`, `ArticleBody.tsx`, and `ArticleToc.tsx` | Reader layout, text rendering, section controls, and contents navigation |
| `src/app/search/` and `src/app/random/` | Search results and the five-second random draw |
| `src/app/about/` | Project information, attribution, and contact |
| `src/app/not-found.tsx` and `src/app/error.tsx` | Site-level recovery screens |
| `public/brand/` | Active wordmark `wordmark.webp`, artwork `hero-bg.webp`, badge `vi-badge.webp`, and social preview `share-homepage.jpg` |
| `docs/screenshots/` | Desktop and phone screenshots embedded in the README |

An article lives at `/wiki/[title]`. Keep the navigation focused on Home, GTA Hub, Random, and About. The root `/wiki` path uses the site 404.

## Design and interaction

- Define design tokens in `src/app/globals.css` and reuse the existing navy, lavender, sunset pink, and cream surfaces. Use Oswald for display headings, Inter for controls and reading, and SignPainter for the script accents. Keep article prose at a minimum 4.5:1 contrast with comfortable line spacing.
- Keep the desktop GTA Hub at two rows by default with an animated **Show all** control. Small screens use swipe tracks with hidden scrollbars. Constrain card artwork to its frame and use the title treatment for cards without an image.
- Keep `overflow-x: clip` on the body so the sticky article mini-map works. Preserve `data-scroll-behavior="smooth"` on `<html>`.
- Keep in-article links on the Next.js router for ordinary clicks and preserve modified clicks. Scroll to the top after the reader mounts when there is no fragment. A contents link should reveal a collapsed section before scrolling to its target. Keep Quick Stats beside the lead on desktop and below the first paragraph on phones.
- Keep autocomplete keyboard controls and clear the input when the user submits a search or selects a suggestion. Keep results pagination functional and the typed query represented in the search URL.
- Use native links into `/random` so each visit starts a fresh draw. The picker replaces the route when it opens the chosen article so Back does not restart the draw.
- Preserve reduced-motion behavior, visible keyboard focus, and the skip-to-content link. Keep the footer spacing at `pb-20 sm:pb-14` for a future widget. Add radio or audio features only when requested.
