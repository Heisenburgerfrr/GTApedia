import Image from "next/image";
import Link from "next/link";
import { HeroSearch } from "@/components/HeroSearch";
import { MotionSection } from "@/components/MotionSection";
import { HomepageFeed } from "@/components/HomepageFeed";

export default function HomePage() {
  return (
    <>
      <section
        aria-labelledby="home-heading"
        className="relative z-20 border-b border-vice-lavender/10 bg-vice-navy-top"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="home-hero-art absolute inset-y-0 right-0 w-full md:w-3/4">
            <Image
              src="/brand/hero-bg.webp"
              alt=""
              fill
              fetchPriority="high"
              sizes="(min-width: 768px) 75vw, 100vw"
              className="object-cover object-[62%_center] opacity-60 md:opacity-90"
            />
          </div>
          <div className="home-hero-shade absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-23 lg:px-12 lg:py-26">
          <MotionSection>
            <p className="mb-4 font-script text-3xl text-vice-pink sm:text-4xl">
              Vice City &amp; Leonida
            </p>
            <h1 id="home-heading" className="max-w-4xl font-display text-[clamp(2.1rem,8.6vw,5.75rem)] leading-[1.02] font-bold tracking-tight text-vice-lavender uppercase">
              Every article.
              <span className="block text-vice-pink">Vice City style.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-vice-lavender sm:text-lg">
              Explore the world of GTA VI, or read any article from English Wikipedia.
            </p>
          </MotionSection>

          <MotionSection delay={0.08}>
            <HeroSearch />
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-vice-lavender">
              <Link href="/#gta-hub" className="underline decoration-vice-pink/50 underline-offset-4 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-pink">
                Browse the GTA Hub
              </Link>
              <a href="/random" className="underline decoration-vice-pink/50 underline-offset-4 hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-pink">
                Random article
              </a>
            </div>
          </MotionSection>
        </div>
      </section>

      {/* 2. GTA 6 Spotlight, 3. GTA Hub, 4. Explore all of Wikipedia */}
      <HomepageFeed />
    </>
  );
}
