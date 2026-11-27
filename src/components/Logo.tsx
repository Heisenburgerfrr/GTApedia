import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

interface LogoProps {
  size?: "sm" | "md";
}

/** Displays the monochrome GTApedia wordmark and links home. */
export function Logo({ size = "md" }: LogoProps) {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-pink"
      aria-label={`${siteConfig.name} home`}
    >
      <Image
        src="/brand/wordmark.webp"
        alt=""
        width={420}
        height={136}
        sizes={size === "sm" ? "130px" : "144px"}
        className={size === "sm" ? "h-9 w-auto sm:h-10" : "h-11 w-auto"}
      />
    </Link>
  );
}
