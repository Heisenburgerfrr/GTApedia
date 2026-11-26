import Image from "next/image";
import Link from "next/link";
import { WantedStars } from "@/components/WantedStars";

export default function NotFoundPage() {
  return (
    <section className="relative flex min-h-[75vh] items-center justify-center overflow-hidden px-4 py-16 sm:px-6">
      {/* Subtle 4K Vice City backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Image
          src="/brand/hero-bg-4k.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-105 object-cover opacity-20 blur-sm"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-vice-navy-top/70 via-vice-navy/80 to-vice-navy-bottom" />
      </div>

      {/* Rockstar-style 404 Card */}
      <div className="relative z-10 w-full max-w-xl rounded-3xl border border-vice-border/70 bg-vice-navy-elevated/90 p-8 text-center text-vice-cream shadow-card backdrop-blur-xl sm:p-12">
        <WantedStars />

        <p className="mt-6 font-script text-2xl text-vice-yellow sm:text-3xl">
          Error 404 &bull; Off the Radar
        </p>
        <h1 className="mt-1 font-display text-5xl tracking-wider text-vice-cream uppercase sm:text-6xl">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-vice-cream/75 sm:text-base">
          Looks like you wandered outside Leonida&apos;s borders. That route
          doesn&apos;t exist on GTApedia.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-vice-pink/90 px-7 py-3 font-menu text-sm font-semibold tracking-wide text-vice-navy transition-all hover:bg-vice-pink hover:shadow-neon-pink focus-visible:outline-2 focus-visible:outline-vice-cyan"
          >
            Back to the city &rarr;
          </Link>
          <Link
            href="/search"
            className="rounded-full border border-vice-border bg-vice-navy/80 px-7 py-3 font-menu text-sm font-medium text-vice-cream transition-colors hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-vice-cyan"
          >
            Search Wikipedia
          </Link>
        </div>
      </div>
    </section>
  );
}
