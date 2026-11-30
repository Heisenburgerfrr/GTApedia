import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

const previewImage = {
  url: "/brand/share-homepage.jpg",
  width: 1200,
  height: 630,
  alt: "GTApedia homepage with Vice City sunset artwork and a Wikipedia search bar",
};

/** Builds consistent Open Graph and X previews from local artwork and route copy. */
export function socialMetadata(
  title: string,
  description: string,
  path: string,
  type: "website" | "article" = "website",
): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type,
      locale: "en_US",
      url: new URL(path, siteConfig.url),
      siteName: siteConfig.name,
      title,
      description,
      images: [{ ...previewImage, type: "image/jpeg" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: previewImage.url, alt: previewImage.alt }],
    },
  };
}
