import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "color" | "mono";
}

const sizeClasses: Record<NonNullable<LogoProps["size"]>, string> = {
  sm: "h-9 w-auto",
  md: "h-11 w-auto",
  lg: "h-20 sm:h-28 w-auto",
};

/**
 * Single source of truth for the GTApedia brand mark.
 * Crossfades seamlessly between /brand/logo.png and /brand/logo-mono.png
 * inside a locked bounding box so there is zero flash or layout shift.
 */
export function Logo({
  className = "",
  size = "md",
  variant = "color",
}: LogoProps) {
  const isMono = variant === "mono";

  return (
    <Link
      href="/"
      className={`relative inline-flex items-center select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vice-cyan rounded-sm ${className}`}
      aria-label={`${siteConfig.name} home`}
    >
      <span className="relative inline-block">
        <Image
          src="/brand/logo.png"
          alt={siteConfig.name}
          width={420}
          height={136}
          priority
          className={`${sizeClasses[size]} transition-opacity duration-300 drop-shadow-[0_2px_12px_rgba(243,90,120,0.35)] ${
            isMono ? "opacity-0" : "opacity-100"
          }`}
        />
        <Image
          src="/brand/logo-mono.png"
          alt=""
          aria-hidden="true"
          width={420}
          height={136}
          priority
          className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-300 drop-shadow-[0_2px_10px_rgba(17,17,31,0.6)] ${
            isMono ? "opacity-100" : "opacity-0"
          }`}
        />
      </span>
    </Link>
  );
}
