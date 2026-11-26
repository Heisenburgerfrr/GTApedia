"use client";

import type { MouseEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";

/**
 * Wraps raw HTML blocks (such as the Wikipedia infobox) so internal /wiki/
 * links use Next.js client-side navigation instead of full-page reloads.
 */
export function WikiLinkWrapper({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const router = useRouter();

  function handleClick(e: MouseEvent<HTMLDivElement>) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    const target = (e.target as HTMLElement | null)?.closest("a");
    if (!target) return;
    const href = target.getAttribute("href");
    if (href && href.startsWith("/wiki/")) {
      e.preventDefault();
      router.push(href);
    }
  }

  return (
    <div onClick={handleClick} className={className}>
      {children}
    </div>
  );
}
