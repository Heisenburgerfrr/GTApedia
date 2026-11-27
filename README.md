# GTApedia

> **Every article. Vice City style.**

A GTA 6-inspired Wikipedia reader built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, and Cheerio. Any English Wikipedia article can be searched, opened, and read live in a Vice City & Leonida theme—no database required.

---

## Features

- **GTA & Rockstar Hub**: Homepage spotlight on *Grand Theft Auto VI* plus 52 curated GTA, character, city, and studio articles fetched live in batched Wikipedia API requests.
- **Full Wikipedia Reader (`/wiki/[title]`)**:
  - Browser-side HTML cleaning with `cheerio` (strips edit links, navboxes, hatnotes, and conflicting inline styles).
  - Sticky **Mini-Map** table of contents with scroll-spy highlighting.
  - **Quick Stats** infobox dossier card.
  - Collapsible mission-banner sections (main sections open, `References` / `External links` collapsed by default, plus **Expand All / Collapse All**).
  - Horizontal scroll wrappers for wide tables, disambiguation support, redirects, and themed missing-article suggestions.
- **Live Search & Autocomplete (`/search`)**:
  - Keyboard-navigable (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`) debounced prefix suggestions with thumbnails in both the header and hero search bars.
  - Full-text search results with highlighted snippets and **Load More** pagination.
- **Vice City Intel Roulette (`/random`)**:
  - 5-second GTA-style loading screen with rotating tips before opening a random Wikipedia article.
- **Custom 404 & Loading Screens**:
  - 5-star wanted-level `not-found` page and GTA loading screens.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, Cache Components)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **Animations**: Framer Motion (respects `prefers-reduced-motion`)
- **HTML Parsing**: Cheerio
- **Data Source**: Wikipedia REST v1 API & MediaWiki Action API (`en.wikipedia.org`)
- **Package Manager**: `pnpm`

---

## Getting Started (Local Development)

Make sure you have **Node.js 20+** and **pnpm** installed.

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Useful Scripts

```bash
pnpm dev      # Start Next.js dev server
pnpm build    # Create optimized production build
pnpm start    # Serve production build locally
pnpm lint     # Run ESLint
```

---

## Customization

- **Site name, tagline, email, language & disclaimer**: Edit [src/config/site.ts](src/config/site.ts). Changing values here updates metadata, header, footer, `User-Agent` headers, `robots.txt`, and `sitemap.xml`.
- **Brand logo**: Replace `public/brand/logo.png` or edit [src/components/Logo.tsx](src/components/Logo.tsx).
- **Theme colors & fonts**: Defined in [src/app/globals.css](src/app/globals.css) and [src/app/layout.tsx](src/app/layout.tsx).

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects Next.js and `pnpm` via `pnpm-lock.yaml`.
4. Click **Deploy**.

### Keeping Vercel Hobby usage low

- The homepage and curated article shells are built without timed ISR. Visitors’ browsers fetch the homepage feed, article text, search results, suggestions, and random picks directly from Wikipedia. Vercel can still resolve a lightweight shell and its metadata for article URLs outside the curated list. The old `/api/search` and `/api/suggest` routes are retired.
- `vercel.json` denies user agents listed in `robots.txt` at Vercel’s edge after deployment. `robots.txt` itself remains available, and the rule leaves Googlebot and Bingbot alone. Check Vercel Firewall activity after deployment for denied matches.
- In **Cloudflare → AI Crawl Control → Crawlers**, set **GPTBot** to **Block** to discard the observed crawler traffic before it reaches Vercel on the proxied hostname. In **Security → WAF → Rate limiting rules**, use the available Free rule if high-rate traffic continues. Start with `starts_with(http.request.uri.path, "/wiki/") and not cf.client.bot`, counted per IP, and verify the effect in Security Events before tightening it. Avoid blanket HTML caching because Next.js also serves React Server Component payloads at page URLs.
- In **Vercel → Usage**, select the same time window as Cloudflare and filter to GTApedia. Check the Fast Origin Transfer, ISR Reads/Writes, and Fluid Active CPU trends after rollout. Usage already accrued remains in the current usage period.

---

## Credits & Attribution

- **Article & media content**: [Wikipedia](https://en.wikipedia.org/), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Every article page links to its original Wikipedia article, revision history, and Wikimedia Commons file credits.
- **Disclaimer**: GTApedia is an unofficial fan project, not affiliated with Rockstar Games, Take-Two Interactive, or the Wikimedia Foundation.
- **Contact & takedown requests**: `contact@gtapedia.us.ci`
