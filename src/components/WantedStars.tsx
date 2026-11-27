"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Animates the wanted-level motif on the route recovery page. */
export function WantedStars() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-2 text-vice-pink sm:gap-3"
    >
      {[0, 1, 2, 3, 4].map((idx) => (
        <motion.svg
          key={idx}
          viewBox="0 0 24 24"
          className="size-7 drop-shadow-[0_0_10px_var(--color-vice-pink)] sm:size-10"
          fill="currentColor"
          initial={prefersReducedMotion ? false : { opacity: 0.15, scale: 0.65 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: idx * 0.12,
            duration: 0.3,
            ease: "easeOut",
          }}
        >
          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
        </motion.svg>
      ))}
    </div>
  );
}
