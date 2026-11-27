import Image from "next/image";
import Link from "next/link";
import { statusPrimaryAction, statusSecondaryAction } from "@/components/PageStatus";
import { WantedStars } from "@/components/WantedStars";

/** Shows recovery links when a GTApedia route cannot be found. */
export default function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-title" className="relative isolate grid min-h-[min(76svh,48rem)] place-items-center overflow-hidden border-b border-vice-lavender/10 px-4 py-12 sm:px-8 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-vice-navy-top">
        <Image
          src="/brand/hero-bg.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-[64%_center] opacity-75 sm:object-center"
        />
        <div className="absolute inset-0 bg-linear-to-b from-vice-navy-top/30 via-vice-navy/35 to-vice-navy-bottom" />
      </div>

      <div className="w-full max-w-xl rounded-3xl border border-vice-lavender/20 bg-linear-to-b from-vice-navy-elevated/90 to-vice-navy-bottom/95 px-5 py-9 text-center shadow-card backdrop-blur-md sm:px-12 sm:py-12">
        <WantedStars />
        <p className="mt-5 font-script text-3xl leading-tight text-vice-pink sm:mt-6 sm:text-4xl">Error 404 &bull; Off the Radar</p>
        <h1 id="not-found-title" className="mt-2 font-display text-[clamp(2.75rem,8vw,4.75rem)] leading-none font-bold tracking-tight text-vice-lavender uppercase">
          Page not found
        </h1>
        <p className="mx-auto mt-5 max-w-[38ch] text-sm leading-relaxed text-vice-lavender-muted sm:text-base">
          Looks like you wandered outside Leonida’s borders. Head back to the city or search for the article you were looking for.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-8">
          <Link href="/" className={statusPrimaryAction}>Back to the city <span aria-hidden="true" className="ml-2">→</span></Link>
          <Link href="/search" className={statusSecondaryAction}>Search Wikipedia</Link>
        </div>
      </div>
    </section>
  );
}
