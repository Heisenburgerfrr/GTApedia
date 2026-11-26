export interface NavLink {
  label: string;
  href: string;
}

export const siteConfig = {
  name: "GTApedia",
  url: "https://gtapedia.us.ci",
  tagline: "Every article. Los Santos style.",
  description:
    "A GTA 6-inspired Wikipedia reader. Search and read any Wikipedia article live in Vice City & Los Santos style.",
  email: "contact@gtapedia.us.ci",
  wikiLang: "en",
  disclaimer:
    "GTApedia is an unofficial fan project, not affiliated with Rockstar Games, Take-Two Interactive or the Wikimedia Foundation.",
  attribution:
    "Content from Wikipedia, licensed under CC BY-SA 4.0.",
  userAgent: "GTApedia/1.0 (https://gtapedia.us.ci; mailto:contact@gtapedia.us.ci)",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "GTA Hub", href: "/#gta-hub" },
    { label: "Random", href: "/random" },
    { label: "About", href: "/about" },
  ] satisfies NavLink[],
} as const;
