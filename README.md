# GTApedia

**Every article. Vice City style.**

GTApedia is a Grand Theft Auto VI–inspired reader for English Wikipedia. Start with the GTA & Rockstar Hub, follow the games back to their real-world inspirations, or search for any topic on Wikipedia.

[Visit GTApedia](https://gtapedia.us.ci) · [Open the GTA VI article](https://gtapedia.us.ci/wiki/Grand_Theft_Auto_VI)

## Screenshots

| Desktop | Phone |
| --- | --- |
| **Homepage** | **Homepage** |
| ![Desktop homepage with Vice City artwork, Wikipedia search and the GTA VI Spotlight](docs/screenshots/desktop-home.jpg) | ![Phone homepage with compact navigation, search and the GTA VI Spotlight](docs/screenshots/mobile-home.jpg) |
| **Article reader** | **Article reader** |
| ![Desktop GTA VI article with a sidebar table of contents and Quick Stats](docs/screenshots/desktop-reader.jpg) | ![Phone GTA VI article with collapsible contents above the reading panel](docs/screenshots/mobile-reader.jpg) |

The phone screenshots were captured at a 390 px browser viewport. Article text in the screenshots comes from [Grand Theft Auto VI on Wikipedia](https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI).

## Features

- **GTA VI Spotlight and GTA & Rockstar Hub** — Browse curated games, characters, voice actors, locations, and studio history. Hub categories expand on desktop and support horizontal swiping on phones.
- **Explore Wikipedia** — Discover the featured article, most-read pages, and short On This Day entries.
- **Live search** — Find English Wikipedia articles with keyboard-friendly suggestions, highlighted result snippets, and pagination.
- **Article reader** — Jump between sections using a sticky desktop mini-map or collapsible phone contents. Open or collapse article sections, browse Quick Stats, scroll wide tables, and follow links between articles. Redirects and disambiguation pages remain part of the reading flow.
- **Random article** — Let a five-second draw choose your next read, open the current pick early, or draw again.
- **Recovery screens** — Missing articles offer related results when available. Invalid routes show a themed 404 with links to Home and Search.

## How it works

Next.js prerenders Home, Search, Random, About, and supported curated article layouts. The browser sends requests directly to Wikipedia for article text, search, suggestions, random picks, and homepage highlights. Cheerio prepares article markup for the reader after the response arrives.

The app runs without an application database or API keys. Home and curated article layouts have no scheduled ISR. Next.js can still resolve the layout and metadata at request time for article URLs outside the prerendered set. Article bodies and live results require JavaScript and a connection to Wikipedia.

The stack uses **Next.js 16 App Router**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **Framer Motion**, and **Cheerio**.

## Run locally

Use Node.js 22 and the pnpm version in [package.json](package.json).

```sh
git clone https://github.com/Heisenburgerfrr/GTApedia.git
cd GTApedia
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server with live reload |
| `pnpm build` | Create the production build |
| `pnpm start` | Serve the production build locally |
| `pnpm lint` | Run ESLint |

## Project layout

| Path | What to find |
| --- | --- |
| [src/app](src/app) | Pages, shared layout, metadata, sitemap, and robots rules |
| [src/components](src/components) | Homepage, search, random draw, and reader components |
| [src/lib/wiki.ts](src/lib/wiki.ts) | Wikipedia request helpers, shared types, and article URLs |
| [src/lib/wiki-cleaner.ts](src/lib/wiki-cleaner.ts) | Article markup processing and link rewriting |
| [src/config/site.ts](src/config/site.ts) | Site metadata, navigation, language, and contact details |
| [src/data/gta-hub.ts](src/data/gta-hub.ts) | Curated article titles and categories |
| [src/app/globals.css](src/app/globals.css) | Theme tokens and article styles |
| [public/brand](public/brand) | Wordmark, artwork, and social preview |

## Deploy to Vercel

Import the repository as a Next.js project. Vercel uses the pnpm lockfile to install dependencies and runs the production build. Set the public site URL in [src/config/site.ts](src/config/site.ts) for your deployment so canonical links and the sitemap point to the right domain.

[vercel.json](vercel.json) blocks selected crawler user agents at the Vercel edge and leaves `/robots.txt` reachable. If you proxy the site through Cloudflare, the AI Crawl Control settings are managed in your Cloudflare dashboard.

## Credits and contact

GTApedia is an unofficial fan project. Rockstar Games, Take-Two Interactive, and the Wikimedia Foundation are independent of this project.

Wikipedia article text is attributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Article pages link to the original article, revision history, and available media credits. Individual images, including game cover art visible in screenshots, may have separate terms. The article text license applies to the Wikipedia text.

Found an issue or have a suggestion? [Open an issue](https://github.com/Heisenburgerfrr/GTApedia/issues) or email [contact@gtapedia.us.ci](mailto:contact@gtapedia.us.ci).
