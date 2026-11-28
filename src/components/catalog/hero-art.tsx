/** Chrome "colonnade shelf" (the logo mark in 3D-ish chrome), Mass hero style. Decorative, inline SVG (no image request). */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" aria-hidden className={className} fill="none">
      <defs>
        <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f4f5" />
          <stop offset="0.35" stopColor="#a1a1aa" />
          <stop offset="0.55" stopColor="#e4e4e7" />
          <stop offset="0.8" stopColor="#71717a" />
          <stop offset="1" stopColor="#d4d4d8" />
        </linearGradient>
        <linearGradient id="chromeSide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#52525b" />
          <stop offset="1" stopColor="#27272a" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#00A1E3" stopOpacity="0.35" />
          <stop offset="1" stopColor="#00A1E3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="128" cy="112" rx="110" ry="90" fill="url(#glow)" />
      <g transform="skewY(-8) translate(0 24)">
        {/* depth (side faces) */}
        <rect x="56" y="40" width="30" height="110" rx="10" fill="url(#chromeSide)" transform="translate(10 8)" />
        <rect x="100" y="40" width="30" height="110" rx="10" fill="url(#chromeSide)" transform="translate(10 8)" />
        <rect x="144" y="54" width="30" height="96" rx="10" fill="url(#chromeSide)" transform="rotate(14 144 150) translate(10 8)" />
        <rect x="48" y="158" width="150" height="12" rx="6" fill="url(#chromeSide)" transform="translate(8 6)" />
        {/* faces */}
        <rect x="56" y="40" width="30" height="110" rx="10" fill="url(#chrome)" />
        <rect x="100" y="40" width="30" height="110" rx="10" fill="url(#chrome)" />
        <rect x="144" y="54" width="30" height="96" rx="10" fill="url(#chrome)" transform="rotate(14 144 150)" />
        <rect x="48" y="158" width="150" height="12" rx="6" fill="url(#chrome)" />
      </g>
    </svg>
  );
}
