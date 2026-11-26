import Link from "next/link";
import { siteConfig } from "@/config/site";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<LogoProps["size"]>, string> = {
  sm: "text-2xl tracking-wider",
  md: "text-3xl tracking-wider",
  lg: "text-5xl sm:text-6xl tracking-wider",
};

/**
 * Single source of truth for the GTApedia brand mark.
 * Swap this component to render an image from /public/brand/ when available.
 */
export function Logo({ className = "", size = "md" }: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 font-display uppercase select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-cyan rounded-sm ${className}`}
      aria-label={`${siteConfig.name} home`}
    >
      <span className="inline-flex items-center justify-center rounded-md border-2 border-vice-cream bg-sunset-gradient px-2.5 py-0.5 shadow-hard-pink">
        <span className={`${sizeClasses[size]} leading-none text-vice-cream drop-shadow-sm`}>
          {siteConfig.name}
        </span>
      </span>
    </Link>
  );
}
