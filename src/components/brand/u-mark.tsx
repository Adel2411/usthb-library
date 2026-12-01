// The U lettermark: Edtly's E path turned a quarter turn (docs/design/halo-redesign.html §4, <symbol id="uShape">).
export const U_PATH = "M30 0H105A15 15 0 0 1 105 30H45A15 15 0 0 0 30 45V75A15 15 0 0 0 45 90H105A15 15 0 0 1 105 120H30A30 30 0 0 1 0 90V30A30 30 0 0 1 30 0Z";
export const U_TRANSFORM = "rotate(-90 60 60)";

/** U in currentColor with the USTHB blue pill (the book). Decorative unless a label is given. */
export function UMark({ className, pill = "var(--brand)" }: { className?: string; pill?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={className} overflow="visible">
      <path transform={U_TRANSFORM} d={U_PATH} fill="currentColor" />
      <rect transform={U_TRANSFORM} x="45" y="45" width="50" height="30" rx="15" fill={pill} />
    </svg>
  );
}

/** "[U]STHB Library": the mark is the U. Host Grotesk 700, "Library" at 500 and 72% opacity. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-head font-bold tracking-[-0.035em] whitespace-nowrap text-fg ${className ?? ""}`}>
      <UMark className="me-[0.05em] size-[0.72em] self-baseline" />
      STHB
      <span className="ms-[0.24em] font-medium opacity-72">Library</span>
    </span>
  );
}
