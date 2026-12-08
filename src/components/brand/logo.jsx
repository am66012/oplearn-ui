/**
 * The OnPointLearn mark — "the Spiral": a path that winds inward to an amber point.
 * Geometry is identical to brand/logo/onpointlearn-mark.svg (see the brand design system).
 * Brand colours are fixed (they don't follow the theme packs); Night colours apply in dark mode.
 */
const SPIRAL = "M7.53 20.59 C7.24 21.67 6.11 24.91 5.82 27.10 C5.53 29.29 5.52 31.58 5.78 33.74 C6.04 35.91 6.60 38.09 7.38 40.09 C8.17 42.10 9.24 44.04 10.48 45.77 C11.72 47.49 13.22 49.08 14.82 50.42 C16.43 51.76 18.25 52.91 20.12 53.80 C21.98 54.68 24.00 55.33 26.00 55.72 C27.99 56.10 30.09 56.22 32.08 56.10 C34.08 55.98 36.11 55.58 37.98 54.97 C39.86 54.36 41.69 53.49 43.33 52.44 C44.97 51.40 46.51 50.12 47.81 48.72 C49.12 47.32 50.26 45.72 51.17 44.07 C52.07 42.42 52.77 40.61 53.22 38.81 C53.67 37.02 53.90 35.12 53.89 33.30 C53.88 31.48 53.62 29.62 53.17 27.89 C52.71 26.15 52.01 24.44 51.15 22.91 C50.29 21.37 49.20 19.91 48.01 18.66 C46.81 17.41 45.42 16.29 43.98 15.39 C42.53 14.50 40.93 13.77 39.34 13.27 C37.74 12.77 36.05 12.48 34.41 12.40 C32.77 12.31 31.08 12.45 29.50 12.77 C27.92 13.10 26.36 13.64 24.93 14.34 C23.51 15.03 22.16 15.93 20.98 16.94 C19.80 17.95 18.73 19.14 17.86 20.38 C16.99 21.63 16.27 23.02 15.74 24.42 C15.22 25.82 14.88 27.31 14.72 28.77 C14.57 30.22 14.61 31.72 14.83 33.14 C15.04 34.56 15.45 35.97 15.99 37.26 C16.54 38.55 17.28 39.79 18.11 40.88 C18.95 41.97 19.95 42.97 21.00 43.79 C22.06 44.62 23.25 45.32 24.45 45.84 C25.66 46.36 26.96 46.73 28.22 46.93 C29.49 47.13 30.81 47.16 32.05 47.04 C33.30 46.92 34.55 46.62 35.70 46.20 C36.85 45.78 37.96 45.20 38.94 44.52 C39.92 43.84 40.83 43.02 41.58 42.14 C42.34 41.26 43.00 40.26 43.50 39.24 C44.00 38.22 44.37 37.12 44.59 36.04 C44.82 34.96 44.89 33.83 44.84 32.76 C44.79 31.69 44.37 30.14 44.27 29.61";
const FAVICON_SPIRAL = "M4.94 10.84 C4.82 11.38 4.30 13.00 4.21 14.08 C4.11 15.16 4.18 16.28 4.38 17.32 C4.57 18.37 4.94 19.41 5.40 20.34 C5.87 21.26 6.49 22.15 7.17 22.90 C7.86 23.64 8.68 24.31 9.53 24.83 C10.37 25.35 11.32 25.76 12.25 26.02 C13.19 26.29 14.19 26.42 15.13 26.41 C16.08 26.41 17.06 26.27 17.95 26.01 C18.84 25.76 19.71 25.36 20.48 24.89 C21.25 24.41 21.96 23.80 22.55 23.15 C23.15 22.50 23.65 21.74 24.04 20.97 C24.42 20.20 24.69 19.36 24.84 18.54 C25.00 17.71 25.03 16.85 24.95 16.04 C24.87 15.23 24.67 14.41 24.38 13.68 C24.10 12.94 23.69 12.23 23.22 11.62 C22.76 11.00 22.19 10.45 21.59 10.00 C21.00 9.56 20.32 9.19 19.64 8.93 C18.96 8.67 18.23 8.51 17.54 8.45 C16.84 8.39 16.11 8.44 15.45 8.57 C14.78 8.70 14.12 8.94 13.54 9.23 C12.95 9.53 12.40 9.93 11.94 10.36 C11.48 10.79 11.07 11.30 10.76 11.83 C10.44 12.35 10.20 12.94 10.05 13.51 C9.90 14.07 9.88 14.95 9.85 15.24";

export function SpiralMark({ size = 32, className, title }) {
  // below 24px the full spiral clogs up — draw the one-turn favicon cut on its tile instead
  if (size < 24) return <SpiralIcon size={size} className={className} title={title} />;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d={SPIRAL} fill="none" strokeWidth="6.5" strokeLinecap="round" className="stroke-[#0e9f9a] dark:stroke-[#2cc5be]" />
      <circle cx="7.53" cy="20.59" r="4.6" className="fill-[#0a7a76] dark:fill-[#2cc5be]" />
      <circle cx="32" cy="32" r="7" className="fill-[#f5a524] dark:fill-[#f7b443]" />
    </svg>
  );
}

/** The tile version (favicon cut): white spiral and amber point on the teal tile. */
export function SpiralIcon({ size = 32, className, title }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <rect width="32" height="32" rx="8" fill="#0e9f9a" />
      <path d={FAVICON_SPIRAL} fill="none" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3.6" fill="#f5a524" />
    </svg>
  );
}

/** The short-form wordmark "OPlearn": OP in ink, learn in Point Teal (brand-strong). */
export function Wordmark({ className }) {
  return (
    <span className={className}>
      OP<span className="text-[#0a7a76] dark:text-[#3fd3cb]">learn</span>
    </span>
  );
}
