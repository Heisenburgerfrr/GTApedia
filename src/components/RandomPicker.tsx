"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getWikiHref } from "@/lib/wiki";

interface RawRandomResponse {
  query?: {
    random?: Array<{ title: string }>;
  };
}

const COUNTDOWN_SECONDS = 5;
const REQUEST_TIMEOUT_MS = 10_000;

const primaryButton = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-vice-pink px-5 text-sm font-semibold text-vice-navy transition-colors hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink disabled:cursor-default disabled:opacity-50";
const secondaryButton = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-vice-lavender/25 px-4 text-sm font-semibold text-vice-lavender transition-colors hover:border-vice-pink hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink";

/** Offers a fresh draw with automatic navigation and a manual open option. */
export function RandomPicker() {
  const [attempt, setAttempt] = useState(0);

  return <RandomDraw key={attempt} onRetry={() => setAttempt((previous) => previous + 1)} />;
}

function RandomDraw({ onRetry }: { onRetry: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [failed, setFailed] = useState(false);
  const finished = useRef(false);

  const leaveDraw = useCallback((href: string) => {
    if (finished.current) return;
    finished.current = true;
    router.replace(href);
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      setFailed(true);
    }, REQUEST_TIMEOUT_MS);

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
        const response = await fetch(
          `https://${siteConfig.wikiLang}.wikipedia.org/w/api.php?${params}`,
          { signal: controller.signal, cache: "no-store" }
        );
        if (!response.ok) throw new Error("Wikipedia did not return an article.");

        const data = (await response.json()) as RawRandomResponse;
        const articles = data.query?.random ?? [];
        const chosen = articles[Math.floor(Math.random() * articles.length)]?.title;
        if (!chosen) throw new Error("Wikipedia returned an empty list.");
        if (!controller.signal.aborted) setTitle(chosen);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        clearTimeout(timeout);
      }
    }

    void pickRandom();
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const deadline = Date.now() + COUNTDOWN_SECONDS * 1000;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (title && secondsLeft === 0) leaveDraw(getWikiHref(title));
  }, [title, secondsLeft, leaveDraw]);

  function restartDraw() {
    if (finished.current) return;
    finished.current = true;
    onRetry();
  }

  const status = title
    ? secondsLeft > 0 ? "Opening automatically" : "Opening article…"
    : secondsLeft > 0 ? "Choosing an article…" : "Waiting for Wikipedia…";

  return (
    <div className="editorial-card min-w-0 rounded-2xl border border-vice-lavender/15 p-5 shadow-card sm:p-8">
      {failed ? (
        <div role="alert">
          <h2 className="editorial-article-title">Couldn’t pick an article</h2>
          <p className="mt-2 text-sm leading-relaxed text-vice-lavender-muted">Try again to draw another article from Wikipedia.</p>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p role="status" className="text-sm font-medium text-vice-lavender-muted">{status}</p>
            {secondsLeft > 0 && (
              <span aria-hidden="true" className="min-w-10 rounded-full border border-vice-pink/25 bg-vice-pink/10 px-2.5 py-1 text-center text-sm font-semibold text-vice-pink tabular-nums">
                {secondsLeft}s
              </span>
            )}
          </div>
          <h2 className="line-clamp-2 min-h-[2.75em] text-2xl leading-tight font-semibold tracking-tight text-vice-lavender [overflow-wrap:anywhere] sm:text-3xl">
            {title ?? "Finding your next read"}
          </h2>
          <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-vice-lavender/12">
            <div
              className="h-full rounded-full bg-vice-pink motion-safe:transition-[width] motion-safe:duration-700"
              style={{ width: `${((COUNTDOWN_SECONDS - secondsLeft) / COUNTDOWN_SECONDS) * 100}%` }}
            />
          </div>
        </>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {failed ? (
          <button type="button" onClick={restartDraw} className={primaryButton}>Try again</button>
        ) : (
          <button
            type="button"
            disabled={!title}
            onClick={() => title && leaveDraw(getWikiHref(title))}
            className={primaryButton}
          >
            Open now
          </button>
        )}
        {title && secondsLeft > 0 && (
          <button type="button" onClick={restartDraw} className={secondaryButton}>Pick again</button>
        )}
        <Link href="/" replace onNavigate={() => { finished.current = true; }} className={secondaryButton}>
          Cancel
        </Link>
      </div>
    </div>
  );
}
