// The Halo brand object "Glow": the U upright in frosted glass, its inner walls lit by the blue book.
// Port of <symbol id="uObj"> and its defs (option G) from docs/design/halo-redesign.html. Use once per hero.
// Light mode puts a 50% brand tint under the glass through --obj-tint (src/app/globals.css).

// The U as an upright cup in the 120 grid (Edtly's E turned a quarter turn, then flattened to one path).
const CUP = "M0 90V15A15 15 0 0 1 30 15V75A15 15 0 0 0 45 90H75A15 15 0 0 0 90 75V15A15 15 0 0 1 120 15V90A30 30 0 0 1 90 120H30A30 30 0 0 1 0 90Z";

export function Glow({ id = "glow", className }: { id?: string; className?: string }) {
  const u = (name: string) => `${id}-${name}`;
  const url = (name: string) => `url(#${u(name)})`;
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={className} overflow="visible">
      <defs>
        <filter id={u("bloom")} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id={u("shadow")} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6" /></filter>
        <clipPath id={u("clip")}><path d={CUP} /></clipPath>
        <filter id={u("wall")} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <linearGradient id={u("book")} gradientUnits="userSpaceOnUse" x1="45" y1="25" x2="45" y2="75">
          <stop offset="0" stopColor="#DDF3FC" />
          <stop offset=".35" stopColor="#7FD3F5" />
          <stop offset="1" stopColor="#00A1E3" />
        </linearGradient>
        <linearGradient id={u("highlight")} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="50">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={u("body")} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="120">
          <stop offset="0" stopColor="#D6E6F7" stopOpacity=".26" />
          <stop offset="1" stopColor="#D6E6F7" stopOpacity=".07" />
        </linearGradient>
        <radialGradient id={u("inner")} gradientUnits="userSpaceOnUse" cx="60" cy="50" r="56">
          <stop offset="0" stopColor="#7FD3F5" stopOpacity=".6" />
          <stop offset=".55" stopColor="#7FD3F5" stopOpacity=".16" />
          <stop offset="1" stopColor="#7FD3F5" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={u("walls")} gradientUnits="userSpaceOnUse" cx="60" cy="50" r="48">
          <stop offset=".25" stopColor="#DDF3FC" stopOpacity=".95" />
          <stop offset=".6" stopColor="#7FD3F5" stopOpacity=".55" />
          <stop offset="1" stopColor="#7FD3F5" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={u("edge")} gradientUnits="userSpaceOnUse" cx="60" cy="50" r="95">
          <stop offset=".2" stopColor="#DDF3FC" stopOpacity=".95" />
          <stop offset=".5" stopColor="#7FD3F5" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity=".35" />
        </radialGradient>
      </defs>
      <g transform="translate(18 14) scale(.7)">
        {/* Shadow: soft, brand-tinted, 8 units below */}
        <path d={CUP} transform="translate(0 8)" fill="#00A1E3" opacity=".3" filter={url("shadow")} />
        {/* Light-mode tint under the glass */}
        <path d={CUP} fill="#00A1E3" style={{ fillOpacity: "var(--obj-tint, 0)" }} />
        {/* Body: frosted chrome, 26% to 7% */}
        <path d={CUP} fill={url("body")} />
        {/* Inner light from the book */}
        <path d={CUP} fill={url("inner")} />
        {/* Inner walls facing the book */}
        <g clipPath={url("clip")}>
          <path d={CUP} fill="none" stroke={url("walls")} strokeWidth="10" filter={url("wall")} />
        </g>
        {/* Top highlight */}
        <path d={CUP} fill={url("highlight")} />
        {/* Edge hairline */}
        <path d={CUP} fill="none" stroke={url("edge")} strokeWidth="1.3" />
        {/* Book with bloom */}
        <rect x="45" y="25" width="30" height="50" rx="15" fill="#7FD3F5" opacity=".85" filter={url("bloom")} />
        <rect x="45" y="25" width="30" height="50" rx="15" fill={url("book")} />
      </g>
    </svg>
  );
}
