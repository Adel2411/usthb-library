# 08 — Design system: Halo

Approved proposal and mockups: [`docs/design/halo-redesign.html`](design/halo-redesign.html) (open it in a browser; it has dark/light and EN/FR switches). This page is the implementation reference. When they disagree, the proposal wins and this page gets fixed.

**Concept.** A calm navy night, one glow of USTHB blue, and frosted glass only where it guides the eye. Drives and module codes stay the clearest thing on every screen.

## 1. Principles

- **One job per screen.** Home finds, a track-year page picks a module, a module page picks a drive.
- **Show what differs.** Rows show the drive kind (folder, file), the group or contributor and the number of sources. True duplicates merge into one row with "N sources". Type chips appear only when they tell rows apart; lecture + tutorial + exam drives read "Full module drive".
- **Personal after the first visit.** A saved track turns home into "Your modules" for the current semester, with recents.
- **Contribution is a tab.** Phone tabs: Home, Browse, Saved, Share.
- **Proof over decoration.** Counts and freshness ("1,340 drives · 305 modules · synced every 6 h", "New this week").
- **Dark and English by default**, Light mode and French one tap away in the top-bar display sheet (sliders icon) and in Settings.
- **Glass with a budget.** Real `backdrop-filter` blur only on the top bar, tab bar, sheets, hero and sidebar (`.glass`). Cards and rows use solid, pre-mixed fills (`.row-surface`), so mid-range Android phones stay smooth.
- **Desktop scales up.** Fluid root size: 16 px up to 1280 px wide, 22 px at 2560 px (`clamp(16px, 10px + 0.46875vw, 22px)`). Everything is in `rem`; grids add at most one column.

## 2. Logo

The **U lettermark** is Edtly's E path, unchanged, turned a quarter turn (`rotate(-90 60 60)`) so it opens upward, plus the 30 × 50 pill (the book) in USTHB blue. Same 120-unit grid: 30-unit strokes, 15-radius caps, 30-radius outer corners. The mark is the U of the wordmark: **[U]STHB Library** (Host Grotesk 700, "Library" at 500 and 72 % opacity).

| File | Use |
|---|---|
| `src/components/brand/u-mark.tsx` | `UMark` and `Wordmark` (inline SVG + text, follow the theme) |
| `src/components/brand/glow.tsx` | `Glow`, the brand object (§3) |
| `public/brand/u-mark-{dark,light,blue}.svg` | lettermark alone: Starlight, Ink navy, or one color on USTHB blue |
| `public/brand/lockup-{dark,light}.svg` | lettermark + wordmark for external use |
| `public/brand/u-icon.svg`, `src/app/icon.svg` | app icon: 64 grid, `rx` 15, `#0070C0` tile, white glyph at translate 11, size 42 |
| `public/brand/u-icon-16.svg` | 16 px favicon variant: glyph only, no pill |
| `public/brand/glow.svg`, `glow-light.svg` | Glow object for posters, banners and share cards |
| `public/icons/*.png`, `src/app/apple-icon.png`, `src/app/favicon.ico` | PNG/ICO exports of the SVG masters |

Rules: never use USTHB's official emblem or seal near the mark; never recolor the book (USTHB blue, or white on blue); never set "USTHB" next to a separate U; always keep "Independent student project. Not affiliated with USTHB." in the footer.

## 3. Brand object: Glow

The U upright in frosted glass, its inner walls lit by the blue book. Layers, back to front: brand-tinted shadow (8 units below), frosted body (chrome 26 % → 7 %), radial inner light from the book, 10-unit inner walls catching the light, white 20 % top highlight, 1.3-unit edge hairline, the book (pale → glow → brand) with a bloom. In light mode a 50 % brand tint sits under the glass (`--obj-tint: 0.5`). **Once per hero, poster or banner.** Each instance takes an `id` so gradient ids stay unique.

## 4. Tokens (`src/app/globals.css`)

CSS custom properties, exposed to Tailwind 4 with `@theme inline`. Dark is the default on first visit; light applies with `[data-theme="light"]`.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#05080F` Abyss | `#F4F7FB` Daylight | canvas |
| `--surface` | `#0C1320` Deep navy | `#FFFFFF` | cards, hero, sidebar |
| `--surface-2` / `--surface-3` | `#131C2E` / `#1A2539` | `#E8EEF6` / `#DDE6F1` | raised, selected |
| `--fg` | `#EEF3FA` Starlight | `#0A1220` Ink navy | primary text, logo |
| `--fg-muted` | `#9AA6BD` Mist | `#4A5670` Slate | secondary text |
| `--brand` | `#00A1E3` USTHB blue | same | logo book, glow, focus (fill only in light: 2.7:1 as text) |
| `--action` | `#0070C0` | `#006CA8` Blue 700 | primary buttons, white text |
| `--accent-text` | `#7FD3F5` Glow | `#006CA8` | links, active labels |
| `--chrome` | `#C9D6EA` | `#8EA0BC` | glass object edges |
| `--glass` | `rgb(130 190 240 / .06)` | `rgb(255 255 255 / .75)` | glass fill on controls |
| `--hairline` | `rgb(190 220 250 / .12)` | `rgb(10 18 32 / .10)` | 1 px inner borders |
| `--halo` | `rgb(0 161 227 / .36)` | `rgb(0 161 227 / .16)` | the one radial glow per screen |
| `--success` `--warning` `--danger` | `#4CC38A` `#F5B544` `#FF6369` | `#1C7A4E` `#9A5800` `#C62A2F` | status |

All text pairs meet WCAG 2.2 AA in both themes (checked by axe in `pnpm e2e`).

**Shape.** 16–20 px radius on panels (`rounded-2xl`, `rounded-3xl`), 10–12 px on buttons, 999 px on filters and chips.

**Component classes** (`@layer components`): `.glass`, `.row-surface`, `.hero-surface`, `.tile-face` (module tiles: mono code over a soft blue corner glow), `.chip`, `.segmented`, `.tag`, `.section-title`, `.eyebrow`, `.icon-button`.

## 5. Typography

| Role | Font | Setting |
|---|---|---|
| Headings, wordmark | Host Grotesk (`--font-head`) | 500, −4 % tracking on h1, −2 % on sections; 700 for the wordmark |
| Text and UI | DM Sans (`--font-sans`) | 400/500/600 |
| Codes and data | DM Mono (`--font-mono`) | 500: module codes, counts, years, breadcrumbs |

Scale: 52/52 hero, 32/36 page title, 22/28 section, 16/24 body, 13/18 meta. Loaded with `next/font/google` in `src/app/fonts.ts` (self-hosted, `display: swap`). Share cards use the same three families.

## 6. Layout

- **Desktop (≥ 1024 px):** glass sidebar (wordmark, Home, Browse, Saved, Settings, "Your track", Programs, and a "Share a drive" card at the bottom), then a content column up to 90 rem. The home hero holds the Glow object on the end side, sized with container units.
- **Phones and tablets:** glass top bar (wordmark, search, display sheet) and a floating glass tab bar: Home, Browse, Saved, Share.
- **Track-year page:** semester switch (current semester first), module grid, then full-year drives (3 rows, "All N drives").
- **Module page:** code block, name, "track · semester · N drives · added Mon YYYY", Save and Add a drive, filters (All, Exams only, Solutions, year), rows; full-year drives in a side column on wide screens. "Wrong or outdated? Report it" sits at the end of the page and in each row's ⋯ menu.

## 7. Motion

The hero halo is static; tiles and cards lift 2 px on hover; sheets fade and slide 4 px. Everything is static under `prefers-reduced-motion`.

## 8. Accessibility (WCAG 2.2 AA)

Semantic landmarks and headings, labels on icon buttons, visible 2 px focus ring in `--focus`, 44 px minimum targets (buttons, chips, segmented controls, links in navigation), AA contrast in both themes, reduced motion. `pnpm e2e` runs axe (WCAG 2.2 AA tags) on the main pages in dark and light.

## 9. Voice

Short, direct, friendly. "Find your courses. Ace your exams." French addresses students with "tu". Credit: "Made by Adel HB" on the About page only.
