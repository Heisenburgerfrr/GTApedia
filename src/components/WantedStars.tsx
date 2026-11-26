"use client";

import { motion, useReducedMotion } from "framer-motion";

export function WantedStars() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-label="5-star wanted level"
      className="flex items-center justify-center gap-2 sm:gap-3"
    >
      {[0, 1, 2, 3, 4].map((idx) =>
        prefersReducedMotion ? (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="h-9 w-9 text-vice-yellow drop-shadow-[0_0_10px_rgba(255,180,86,0.7)] sm:h-11 sm:w-11"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
          </svg>
        ) : (
          <motion.svg
            key={idx}
            viewBox="0 0 24 24"
            className="h-9 w-9 text-vice-yellow drop-shadow-[0_0_12px_rgba(255,180,86,0.8)] sm:h-11 sm:w-11"
            fill="currentColor"
            aria-hidden="true"
            initial={{ opacity: 0.15, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: idx * 0.16,
              duration: 0.3,
              ease: "easeOut",
            }}
          >
            <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
          </motion.svg>
        )
      )}
    </div>
  );
}
