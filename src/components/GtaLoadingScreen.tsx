"use client";

import { useEffect, useState } from "react";
import { gtaLoadingTips } from "@/data/loading-tips";

interface GtaLoadingScreenProps {
  headline?: string;
  subline?: string;
}

/**
 * GTA-style loading screen with rotating original tips and a neon sunset progress bar.
 */
export function GtaLoadingScreen({
  headline = "Loading Dossier...",
  subline = "Syncing live intel from Wikipedia",
}: GtaLoadingScreenProps) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % gtaLoadingTips.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="relative flex min-h-[65vh] items-center justify-center overflow-hidden bg-sunset-hero px-4 py-16 sm:px-6"
    >
      <div className="vice-card relative z-10 w-full max-w-xl rounded-2xl bg-vice-navy/92 p-7 text-center text-vice-cream shadow-card backdrop-blur-md sm:p-10">
        {/* Spinning Vice Radar Emblem */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-vice-pink bg-vice-navy-elevated shadow-neon-pink">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-vice-yellow border-t-transparent" />
        </div>

        <p className="font-script text-xl text-vice-yellow sm:text-2xl">
          {subline}
        </p>
        <h1 className="mt-1 font-display text-4xl tracking-wider text-vice-cream uppercase sm:text-5xl">
          {headline}
        </h1>

        {/* Animated Sunset Progress Bar */}
        <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-vice-purple/40">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-sunset-gradient" />
        </div>

        {/* Fixed-height Rotating Tip */}
        <div className="mt-6 flex h-20 items-center justify-center rounded-xl border border-vice-purple/60 bg-vice-navy-elevated/80 px-4 text-sm leading-relaxed text-vice-cream/90">
          <p className="line-clamp-2">{gtaLoadingTips[tipIndex]}</p>
        </div>
      </div>
    </section>
  );
}
