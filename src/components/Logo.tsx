import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<LogoProps["size"]>, string> = {
  sm: "h-9 w-auto",
  md: "h-11 w-auto",
  lg: "h-20 sm:h-28 w-auto",
};

/**
 * Single source of truth for the GTApedia brand mark.
 * Renders /public/brand/logo.png across all pages.
 */
export function Logo({ className = "", size = "md" }: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-cyan rounded-sm ${className}`}
      aria-label={`${siteConfig.name} home`}
    >
      <Image
        src="/brand/logo.png"
        alt={siteConfig.name}
        width={420}
        height={136}
        priority
        className={`${sizeClasses[size]} drop-shadow-[0_2px_12px_rgba(243,90,120,0.4)]`}
      />
    </Link>
  );
}
