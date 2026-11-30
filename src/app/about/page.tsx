import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AboutContactForm } from "@/components/AboutContactForm";
import { siteConfig } from "@/config/site";
import { socialMetadata } from "@/lib/social-metadata";

const description = "Meet GTApedia, an independent Vice City–inspired reader for English Wikipedia.";

export const metadata: Metadata = {
  title: "About",
  description,
  ...socialMetadata(`About ${siteConfig.name}`, description, "/about"),
  alternates: {
    canonical: "/about",
  },
};

/** Explains GTApedia’s purpose, data sources, and contact options. */
export default function AboutPage() {
  return (
    <div className="editorial-section homepage-editorial pb-14 sm:pb-20">
      <section
        aria-labelledby="about-title"
        className="grid items-center gap-8 border-b border-vice-lavender/12 py-10 sm:gap-10 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-18"
      >
        <div className="min-w-0">
          <p className="mb-3 font-script text-2xl text-vice-pink sm:text-3xl">{siteConfig.tagline}</p>
          <h1 id="about-title" className="font-display text-[clamp(3rem,8vw,6.25rem)] leading-[1.04] font-bold tracking-tight text-vice-lavender uppercase">
            About <span className="block text-vice-pink">{siteConfig.name}</span>
          </h1>
          <p className="mt-5 max-w-[43ch] text-base leading-relaxed text-vice-lavender-muted sm:text-lg">
            A Vice City and Leonida-inspired home for English Wikipedia.
            Explore Grand Theft Auto and Rockstar Games through the GTA Hub,
            or look up any topic.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-vice-pink px-5 text-sm font-semibold text-vice-navy transition-colors hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
              Back to home
            </Link>
            <a href="/random" className="inline-flex min-h-11 items-center rounded-full border border-vice-lavender/25 px-5 text-sm font-semibold text-vice-lavender transition-colors hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
              Random article
            </a>
          </div>
        </div>

        <figure className="min-w-0">
          <Image
            src="/brand/vice-city-postcard.jpg"
            alt="Illustrated Vice City postcard with boats crossing a turquoise bay in front of the skyline"
            width={1600}
            height={900}
            sizes="(min-width: 94rem) 670px, (min-width: 64rem) 40vw, 92vw"
            className="h-auto w-full rounded-2xl border border-vice-lavender/15"
          />
          <figcaption className="mt-2 text-xs text-vice-lavender-muted">
            <a href="https://www.rockstargames.com/VI/media/artwork-wallpapers" className="rounded-sm underline decoration-vice-lavender/35 underline-offset-4 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-vice-pink">
              Vice City Postcard by Rockstar Games
            </a>
          </figcaption>
        </figure>
      </section>

      <div className="editorial-card mt-8 grid overflow-hidden rounded-2xl border border-vice-lavender/15 sm:mt-10 lg:grid-cols-2">
        <div className="min-w-0 divide-y divide-vice-lavender/12 px-5 sm:px-8 lg:px-10">
          <section aria-labelledby="about-reader" className="py-6 sm:py-8">
            <h2 id="about-reader" className="editorial-article-title">Live Wikipedia</h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-vice-lavender-muted sm:text-base">
              Search results, articles, and daily picks come from Wikipedia’s public APIs.
              You can read without creating an account, and {siteConfig.name} runs without a separate article database.
            </p>
          </section>

          <section aria-labelledby="about-credits" className="py-6 sm:py-8">
            <h2 id="about-credits" className="editorial-article-title">Project and credits</h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-vice-lavender-muted sm:text-base">{siteConfig.disclaimer}</p>
            <p className="mt-3 text-sm leading-relaxed text-vice-lavender-muted">{siteConfig.attribution}</p>
          </section>
        </div>

        <section aria-labelledby="about-contact" className="min-w-0 border-t border-vice-lavender/12 bg-vice-navy/30 px-5 py-6 sm:p-8 lg:border-t-0 lg:border-l lg:px-10">
          <h2 id="about-contact" className="editorial-article-title">Get in touch</h2>
          <p className="mt-3 text-sm leading-relaxed text-vice-lavender-muted sm:text-base">
            Have feedback, a question, or a takedown request? Start a draft in your email app.
          </p>
          <AboutContactForm />
        </section>
      </div>
    </div>
  );
}
