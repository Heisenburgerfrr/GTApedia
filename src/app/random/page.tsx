import type { Metadata } from "next";
import Image from "next/image";
import { RandomPicker } from "@/components/RandomPicker";
import { siteConfig } from "@/config/site";
import { socialMetadata } from "@/lib/social-metadata";

const description = "Let a five-second draw pick your next read from English Wikipedia.";

export const metadata: Metadata = {
  title: "Random Article",
  description,
  ...socialMetadata(`Random Article | ${siteConfig.name}`, description, "/random"),
  robots: {
    index: false,
    follow: true,
  },
};

/** Shows a live Wikipedia draw in GTApedia’s sunset layout. */
export default function RandomArticlePage() {
  return (
    <section aria-labelledby="random-heading" className="relative isolate border-b border-vice-lavender/10 bg-vice-navy-top">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="home-hero-art absolute inset-y-0 right-0 w-full md:w-3/4">
          <Image
            src="/brand/hero-bg.webp"
            alt=""
            fill
            sizes="(min-width: 48rem) 75vw, 100vw"
            className="object-cover object-[68%_center] opacity-45 md:opacity-65"
          />
        </div>
        <div className="home-hero-shade absolute inset-0" />
      </div>
      <div className="editorial-section homepage-editorial relative grid min-h-[min(72svh,44rem)] content-center items-center gap-7 py-12 sm:gap-10 sm:py-18 md:grid-cols-[.9fr_1fr] lg:gap-14">
        <div className="min-w-0">
          <h1 id="random-heading" className="font-display text-[clamp(3.15rem,7vw,6rem)] leading-none font-bold tracking-tight text-vice-lavender uppercase">
            Random <span className="block text-vice-pink">article</span>
          </h1>
          <p className="mt-4 max-w-[36ch] text-base leading-relaxed text-vice-lavender-muted sm:text-lg">
            A new read from across English Wikipedia, picked at random.
          </p>
        </div>
        <RandomPicker />
      </div>
    </section>
  );
}
