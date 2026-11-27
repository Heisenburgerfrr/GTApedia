"use client";

import Image from "next/image";
import { useState } from "react";
import type { WikiThumbnail } from "@/lib/wiki";

/** Shows a Wikipedia thumbnail or a typographic tile if artwork cannot load. */
export function ArticleTileThumbnail({ title, thumbnail }: {
  title: string;
  thumbnail?: WikiThumbnail | null;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  if (!thumbnail || thumbnail.source === failedSource) {
    return (
      <div className="editorial-artwork-fallback">
        <span>{title}</span>
      </div>
    );
  }

  return (
    <Image
      src={thumbnail.source}
      alt=""
      fill
      unoptimized
      onError={() => setFailedSource(thumbnail.source)}
      className={thumbnail.width >= thumbnail.height * 1.3 ? "object-contain md:object-cover" : "object-contain"}
    />
  );
}
