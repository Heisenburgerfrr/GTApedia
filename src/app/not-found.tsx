import Link from "next/link";
import { WantedStars } from "@/components/WantedStars";

export default function NotFoundPage() {
  return (
    <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-sunset-hero px-4 py-16 sm:px-6">
      <div className="vice-card relative z-10 w-full max-w-xl rounded-2xl bg-vice-navy/95 p-8 text-center text-vice-cream shadow-card backdrop-blur-md sm:p-10">
        <WantedStars />

        <p className="mt-5 font-script text-2xl text-vice-pink">
          Error 404 &bull; Off the Radar
        </p>
        <h1 className="mt-1 font-display text-5xl tracking-wider text-vice-cream uppercase sm:text-6xl">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-vice-cream/80">
          Looks like you wandered outside Leonida&apos;s borders. That route
          doesn&apos;t exist on {`GTApedia`}.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl border-2 border-vice-cream bg-sunset-gradient px-6 py-3 font-display text-xl tracking-wider text-vice-cream uppercase shadow-neon-pink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-vice-cyan"
          >
            Back to the city &rarr;
          </Link>
          <Link
            href="/search"
            className="rounded-xl border-2 border-vice-purple bg-vice-navy-elevated px-6 py-3 font-display text-xl tracking-wider text-vice-cream uppercase transition-colors hover:border-vice-pink"
          >
            Search Wikipedia
          </Link>
        </div>
      </div>
    </section>
  );
}
