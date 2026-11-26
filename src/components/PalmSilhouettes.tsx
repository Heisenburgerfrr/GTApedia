export function PalmSilhouettes() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Left palm silhouette */}
      <svg
        viewBox="0 0 240 320"
        className="absolute -bottom-6 -left-10 h-64 w-48 text-vice-navy/35 sm:left-0 sm:h-80 sm:w-60"
        fill="currentColor"
      >
        <path d="M112 320c6-68 16-132 34-192-18 8-35 20-50 36 10-22 25-40 44-52-24 0-48 8-68 23 16-18 37-31 61-36-24-10-51-12-76-4 22-14 49-18 75-10-14-20-34-34-58-40 26-3 51 8 68 27-2-25 5-50 20-70-3 24 2 48 14 68 12-22 33-38 58-44-21 15-36 37-43 62 22-12 48-16 73-10-24 6-46 19-62 39 24-2 48 6 67 22-22-7-46-6-68 4 19 10 35 26 45 45-16-15-36-26-58-30-16 62-25 126-30 194h-22z" />
      </svg>

      {/* Right palm silhouette */}
      <svg
        viewBox="0 0 240 320"
        className="absolute -bottom-6 -right-10 h-72 w-52 -scale-x-100 text-vice-navy/30 sm:right-2 sm:h-96 sm:w-72"
        fill="currentColor"
      >
        <path d="M112 320c6-68 16-132 34-192-18 8-35 20-50 36 10-22 25-40 44-52-24 0-48 8-68 23 16-18 37-31 61-36-24-10-51-12-76-4 22-14 49-18 75-10-14-20-34-34-58-40 26-3 51 8 68 27-2-25 5-50 20-70-3 24 2 48 14 68 12-22 33-38 58-44-21 15-36 37-43 62 22-12 48-16 73-10-24 6-46 19-62 39 24-2 48 6 67 22-22-7-46-6-68 4 19 10 35 26 45 45-16-15-36-26-58-30-16 62-25 126-30 194h-22z" />
      </svg>
    </div>
  );
}
