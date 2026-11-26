"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getWikiHref } from "@/lib/wiki";
import { gtaLoadingTips } from "@/data/loading-tips";

interface RawRandomResponse {
  query?: {
    random?: Array<{ id: number; ns: number; title: string }>;
  };
}

const DELAY_MS = 3000;

/**
 * GTA-style 3-second loading & mission briefing screen that fetches 5 random
 * Wikipedia titles, picks one at random, and navigates after 3.0s.
 */
export function RandomPicker() {
  const router = useRouter();
  const [targetTitle, setTargetTitle] = useState<string | null>(null);
  const [msLeft, setMsLeft] = useState(DELAY_MS);
  const [tipIndex, setTipIndex] = useState(0);
  const targetRef = useRef<string | null>(null);
  const navigatedRef = useRef(false);

  // Fetch 5 random Wikipedia titles immediately
  useEffect(() => {
    const controller = new AbortController();

    async function pickRandom() {
      try {
        const params = new URLSearchParams({
          action: "query",
          list: "random",
          rnnamespace: "0",
          rnlimit: "5",
          maxage: "0",
          smaxage: "0",
          format: "json",
          origin: "*",
          cb: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        });
        const res = await fetch(
          `https://${siteConfig.wikiLang}.wikipedia.org/w/api.php?${params.toString()}`,
          { signal: controller.signal, cache: "no-store" }
        );
        if (res.ok) {
          const data = (await res.json()) as RawRandomResponse;
          const list = data.query?.random ?? [];
          if (list.length > 0) {
            const chosen = list[Math.floor(Math.random() * list.length)];
            if (chosen?.title) {
              targetRef.current = chosen.title;
              setTargetTitle(chosen.title);
              return;
            }
          }
        }
      } catch {
        // Fallback below if aborted or network fails
      }
      if (!controller.signal.aborted) {
        targetRef.current = "Grand Theft Auto VI";
        setTargetTitle("Grand Theft Auto VI");
      }
    }

    pickRandom();
    return () => controller.abort();
  }, []);

  // Rotate tips every 2.5 seconds
  useEffect(() => {
    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % gtaLoadingTips.length);
    }, 2500);
    return () => clearInterval(tipTimer);
  }, []);

  // Wall-clock 5-second countdown + automatic redirect
  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const remaining = Math.max(0, DELAY_MS - (Date.now() - start));
      setMsLeft(remaining);

      if (remaining <= 0 && targetRef.current && !navigatedRef.current) {
        navigatedRef.current = true;
        clearInterval(interval);
        router.push(getWikiHref(targetRef.current));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [router]);

  const secondsLeft = Math.ceil(msLeft / 1000);
  const progressPercent = Math.min(100, ((DELAY_MS - msLeft) / DELAY_MS) * 100);

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-vice-navy px-4 py-14 sm:px-6"
    >
      {/* Cinematic Vice City Backdrop */}
      <Image
        src="/brand/hero-banner.png"
        alt=""
        fill
        priority
        aria-hidden="true"
        className="scale-105 object-cover opacity-30 blur-[2px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-vice-navy via-vice-navy/75 to-vice-deep-violet/80"
      />

      {/* GTA Loading Card */}
      <div className="vice-card relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border-3 border-vice-pink bg-vice-navy/95 text-vice-cream shadow-neon-pink backdrop-blur-xl">
        {/* Top Mission Header */}
        <div className="flex items-center justify-between border-b-2 border-vice-purple/60 bg-sunset-gradient px-5 py-3">
          <span className="font-display text-lg tracking-widest text-vice-cream uppercase drop-shadow-sm">
            Vice City Intel Roulette
          </span>
          <span className="rounded-md bg-vice-navy/85 px-2.5 py-0.5 font-mono text-xs font-bold text-vice-yellow">
            {secondsLeft > 0 ? `WARPING IN ${secondsLeft}S` : "LAUNCHING..."}
          </span>
        </div>

        <div className="p-6 text-center sm:p-10">
          <p className="font-script text-2xl text-vice-yellow sm:text-3xl">
            Loading Random Dossier...
          </p>

          <h1 className="mt-2 min-h-[3.25rem] font-display text-3xl tracking-wider text-vice-cream uppercase sm:min-h-[3.75rem] sm:text-5xl line-clamp-2">
            {targetTitle ? targetTitle : "Scanning Wikipedia..."}
          </h1>

          {/* 5-Second Sunset Progress Bar */}
          <div className="mt-6">
            <div className="h-3 w-full overflow-hidden rounded-full border border-vice-purple bg-vice-navy-elevated">
              <div
                className="h-full rounded-full bg-sunset-gradient transition-[width] duration-100 ease-linear"
                style={{ width: `${Math.max(progressPercent, 4)}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs font-semibold tracking-wider text-vice-cream/70 uppercase">
              <span>{targetTitle ? "Target Locked" : "Acquiring Signal"}</span>
              <span>{Math.round(progressPercent)}%</span>
            </div>
          </div>

          {/* Fixed-height Tip Box (prevents layout jump between 1-line and 2-line tips) */}
          <div className="mt-6 flex h-20 items-center justify-center rounded-xl border-2 border-vice-purple/60 bg-vice-navy-elevated/90 px-5 text-sm leading-relaxed text-vice-cream/90">
            <p className="line-clamp-2">{gtaLoadingTips[tipIndex]}</p>
          </div>

          {/* Optional Skip / Cancel Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {targetTitle ? (
              <Link
                href={getWikiHref(targetTitle)}
                className="rounded-xl border-2 border-vice-cream bg-sunset-gradient px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase shadow-hard transition-transform hover:-translate-y-0.5"
              >
                Open Now &rarr;
              </Link>
            ) : (
              <span className="rounded-xl border-2 border-vice-purple/40 bg-vice-navy-elevated px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream/40 uppercase">
                Acquiring...
              </span>
            )}
            <Link
              href="/"
              className="rounded-xl border-2 border-vice-purple bg-vice-navy-elevated px-5 py-2.5 font-display text-lg tracking-wider text-vice-cream uppercase hover:border-vice-pink"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
