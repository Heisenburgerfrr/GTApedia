export type GtaHubCategoryId =
  | "gta-6"
  | "games"
  | "characters"
  | "places"
  | "studio-culture";

export interface GtaHubEntry {
  title: string;
  subtitle?: string;
}

export interface GtaHubCategory {
  id: GtaHubCategoryId;
  label: string;
  description: string;
  entries: GtaHubEntry[];
}

export const gtaHubCategories: GtaHubCategory[] = [
  {
    id: "gta-6",
    label: "GTA 6 Spotlight",
    description: "Everything surrounding Leonida, Vice City, and the next era.",
    entries: [
      { title: "Grand Theft Auto VI", subtitle: "The upcoming flagship title" },
      { title: "Miami", subtitle: "Real-world inspiration for Vice City" },
      { title: "Florida", subtitle: "Inspiration for the state of Leonida" },
      { title: "Everglades", subtitle: "Inspiration for the Grassrivers" },
    ],
  },
  {
    id: "games",
    label: "Games",
    description: "Every mainline entry, classic expansion, and spin-off.",
    entries: [
      { title: "Grand Theft Auto" },
      { title: "Grand Theft Auto (video game)" },
      { title: "Grand Theft Auto 2" },
      { title: "Grand Theft Auto III" },
      { title: "Grand Theft Auto: Vice City" },
      { title: "Grand Theft Auto: San Andreas" },
      { title: "Grand Theft Auto: Liberty City Stories" },
      { title: "Grand Theft Auto: Vice City Stories" },
      { title: "Grand Theft Auto IV" },
      { title: "Grand Theft Auto IV: The Lost and Damned" },
      { title: "Grand Theft Auto: The Ballad of Gay Tony" },
      { title: "Grand Theft Auto: Chinatown Wars" },
      { title: "Grand Theft Auto V" },
      { title: "Grand Theft Auto Online" },
      { title: "Grand Theft Auto: The Trilogy – The Definitive Edition" },
    ],
  },
  {
    id: "characters",
    label: "Characters & Voice Cast",
    description: "Protagonists, antagonists, and the actors behind them.",
    entries: [
      { title: "Carl Johnson (Grand Theft Auto)" },
      { title: "Tommy Vercetti" },
      { title: "Niko Bellic" },
      { title: "Trevor Philips" },
      { title: "Michael De Santa" },
      { title: "Franklin Clinton" },
      { title: "Claude (Grand Theft Auto)" },
      { title: "Ray Liotta" },
      { title: "Steven Ogg" },
      { title: "Ned Luke" },
      { title: "Shawn Fonteno" },
      { title: "Young Maylay" },
      { title: "Samuel L. Jackson" },
    ],
  },
  {
    id: "places",
    label: "Cities & Inspirations",
    description: "Fictional metropolises and the real-world cities they parody.",
    entries: [
      { title: "Liberty City (Grand Theft Auto)" },
      { title: "Vice City" },
      { title: "San Andreas (Grand Theft Auto)" },
      { title: "Los Angeles" },
      { title: "New York City" },
      { title: "San Francisco" },
      { title: "Las Vegas" },
      { title: "Miami Beach, Florida" },
      { title: "Hollywood" },
      { title: "Salton Sea" },
    ],
  },
  {
    id: "studio-culture",
    label: "Studio & Culture",
    description: "Rockstar Games, key creators, engines, and cultural impact.",
    entries: [
      { title: "Rockstar Games" },
      { title: "Rockstar North" },
      { title: "Take-Two Interactive" },
      { title: "Sam Houser" },
      { title: "Dan Houser" },
      { title: "Leslie Benzies" },
      { title: "Rockstar Advanced Game Engine" },
      { title: "Lazlow Jones" },
      { title: "Hot Coffee (minigame)" },
      { title: "Red Dead Redemption 2" },
    ],
  },
];

export const allGtaHubTitles: string[] = gtaHubCategories.flatMap((category) =>
  category.entries.map((entry) => entry.title)
);
