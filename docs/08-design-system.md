# 08 — Design system

## 1. Inspiration: what we take from *Mass*

Reference: the *Mass* Framer template (screens for Home, About, Inspiration, No-code at Desktop 1200 / Tablet 810–1199 / Phone).

| Mass pattern | What it becomes in USTHB Library |
|---|---|
| Near-black canvas, very low-contrast surfaces, thin borders | Dark-first theme, same calm mood |
| Left sidebar: logo, primary links (Home, About, Sponsor), divider, category links with line icons | Logo; primary links (Accueil, Favoris, Contribuer, À propos); divider; programs (Licence, Ingénieur, Master) and my track |
| "Endorsed by" card pinned to the bottom of the sidebar | "Ajouter une ressource" card (and "Installer l'app" when available) |
| Page header: small title left, "Submit resource" button right | Same on every page (`PageHeader`): location ("Accueil", "Informatique / L2–L3 ACAD / L2") left, "Ajouter une ressource" right, page `h1` below |
| Hero card: glassy gradient with a chrome 3D lightning bolt, title "Get Inspired. Stay Creative." | Glass hero with a large search field and a chrome-like book/stack shape in USTHB blue tints |
| Sections ("Featured", "Inspiration", "No Code") with 4-column tile grids, label + category under each tile | Home: one section per program (Licence, Ingénieur, Master) with track tiles; track-year: one section per semester with module tiles | Sections per semester; module tiles: big monospaced code on a gradient tile; name + "S3 · 6 ressources" under it |
| Featured tiles with title + category chip + ↗ | Collection drive cards and resource rows with "Ouvrir ↗" |
| Breakpoints: Desktop ≥ 1200, Tablet 810–1199, Phone < 810; phone uses top bar + hamburger, 2-column grid | Same breakpoints and behavior |
| Footer links in small caps (TWITTER, INSTAGRAM…) | Footer: GITHUB · CONTRIBUER · SIGNALER · FACULTÉ, plus the "student project" disclaimer |

What we **do not** copy: Mass's exact layouts, assets, imagery, wordmark or copy. The system below is our own, built for a catalog of modules.

## 2. Logo — "Colonnade shelf"

Three rounded pillars on a base line, inside a rounded tile in USTHB blue. The pillars come from the colonnade in the USTHB emblem. The last one leans, which turns the colonnade into books on a shelf: **USTHB** + **Library** in one shape. The solid rounded tile with a single accent follows the same idea as Edtly (another USTHB CS student tool), so the two tools feel related.

| File | Use |
|---|---|
| `public/brand/logo-mark.svg` | the mark alone (sidebar collapsed, top bar on phones, avatars) |
| `public/brand/logo-full-dark.svg` | mark + "USTHB Library" in `#EDEDEF`, for dark backgrounds |
| `public/brand/logo-full-light.svg` | mark + "USTHB Library" in `#0B0B0C`, for light backgrounds |
| `public/brand/usthb-logo*.svg` | official USTHB logo, reference only (About page), never as our logo |

Specification:

- Grid: 64 × 64 tile, corner radius 16, fill `#00A1E3`. Glyph fill `#00131C`: pillars 9 × 33 (radius 3) at x = 13 and 26, third pillar 9 × 29 rotated 14° around its bottom-left corner, base 42 × 3.5 (radius 1.75).
- Wordmark: **"USTHB Library"** — always this casing, never "usthb library" or "USTHB library". Set in Varela Round (SIL OFL 1.1), converted to outlines, so the logo never depends on a loaded font. Cap height = 26/64 of the tile, gap between mark and text = 18/64.
- Clear space: at least 1/4 of the tile size on every side.
- Minimum size: mark 16 px (favicon), full logo 24 px tall.
- Don't: recolor the tile outside `#00A1E3` (except one-color black or white versions for print), add effects, rotate, or separate the leaning pillar.
- The assets were generated once from this spec (glyph outlines with fontTools, PNGs rendered with sharp). The SVGs in `public/brand/` are the masters: edit those, then re-export the PNG icons.

## 3. Design principles

1. **Search is the hero.** Every home view puts the search field first.
2. **One accent.** USTHB blue marks interactive and "you are here" states only.
3. **Codes are the brand.** Module codes in Geist Mono are the visual anchor of tiles, rows and results.
4. **Quiet surfaces, loud content.** Borders and tints are subtle; text and codes carry hierarchy.
5. **Three taps.** Any flow longer than three interactions to a Drive link is a design bug.

## 4. Tokens

Tokens are CSS custom properties in `src/app/globals.css`, exposed to Tailwind 4 through `@theme inline`. Dark is the default on first visit, whatever the system preference. Light applies with `[data-theme="light"]`, set from the Light mode toggle in the top-bar display sheet or in Settings, and remembered in `localStorage`.

### 4.1 Color — brand scale (from USTHB `#00A1E3`)

| Token | Hex | Use |
|---|---|---|
| `brand-50` | `#E6F7FD` | light-theme tint backgrounds |
| `brand-100` | `#C2ECFA` | |
| `brand-200` | `#8FDBF5` | dark-theme accent text on dark surfaces |
| `brand-300` | `#52C6EE` | dark-theme links/focus |
| `brand-400` | `#1FB2E8` | hover |
| `brand-500` | `#00A1E3` | **primary**: buttons, active nav, focus ring |
| `brand-600` | `#0083BA` | pressed |
| `brand-700` | `#006794` | light-theme links/text accent (AA on white) |
| `brand-800` | `#004E70` | |
| `brand-900` | `#00364F` | dark-theme tinted surfaces |

Text on a `brand-500` button is **`#00131C` (near-black)**, not white. White on `#00A1E3` is about 2.9:1 and fails AA. Near-black is above 7:1.

### 4.2 Color — semantic (dark default / light)

| Token | Dark | Light | Use |
|---|---|---|---|
| `bg` | `#0B0B0C` | `#FAFAFA` | page canvas |
| `bg-subtle` | `#0F0F11` | `#F4F4F5` | sidebar |
| `surface` | `#141416` | `#FFFFFF` | cards |
| `surface-2` | `#1A1A1D` | `#F4F4F5` | hover, inputs |
| `surface-3` | `#222226` | `#E9E9EC` | pressed, selected |
| `border` | `rgb(255 255 255 / 0.07)` | `rgb(0 0 0 / 0.08)` | default hairlines |
| `border-strong` | `rgb(255 255 255 / 0.13)` | `rgb(0 0 0 / 0.14)` | inputs, focus-adjacent |
| `text` | `#EDEDEF` | `#0B0B0C` | primary text |
| `text-muted` | `#A1A1AA` | `#52525B` | secondary text (AA on bg) |
| `text-subtle` | `#8B8B95` | `#5F5F68` | captions, meta (≥ 4.5:1 on every surface; axe-checked in e2e) |
| `accent` | `brand-500` | `brand-500` | primary actions |
| `accent-text` | `brand-300` | `brand-700` | links, active labels |
| `focus` | `brand-300` | `brand-600` | focus ring |
| `success` | `#22C55E` | `#15803D` | |
| `warning` | `#F59E0B` | `#B45309` | "reported" notices |
| `danger` | `#F87171` | `#B91C1C` | errors |

### 4.3 Resource type colors

Low-saturation chips, so a list of chips never shouts.

| Type | Dot / text (dark) | Chip background (dark) |
|---|---|---|
| Cours | `#7CC4FA` | `rgb(124 196 250 / 0.10)` |
| TD | `#B4A1FF` | `rgb(180 161 255 / 0.10)` |
| TP | `#5EEAD4` | `rgb(94 234 212 / 0.10)` |
| Examens | `#FCD34D` | `rgb(252 211 77 / 0.10)` |
| Corrigés | `#86EFAC` | `rgb(134 239 172 / 0.10)` |
| Séries Beskri | `#67E8F9` | `rgb(103 232 249 / 0.10)` |
| Résumés | `#F9A8D4` | `rgb(249 168 212 / 0.10)` |
| Projets | `#FDBA74` | `rgb(253 186 116 / 0.10)` |
| Livres | `#CBD5E1` | `rgb(203 213 225 / 0.10)` |

Light theme uses darker shades (700–800, tuned until axe passes) with the same 10 % tint background. Chips always carry the label text; color is never the only signal.

### 4.4 Module tile gradients

Each module tile gets a deterministic gradient from a hash of its ID. It picks one of 8 cool hue pairs (blue, cyan, teal, indigo, sky, violet, slate, steel) at low saturation:

```css
background:
  radial-gradient(120% 90% at 0% 0%, rgb(var(--tile-a) / .22), transparent 60%),
  radial-gradient(100% 80% at 100% 100%, rgb(var(--tile-b) / .18), transparent 55%),
  var(--surface);
```

The code sits centered in `text-3xl` Geist Mono, weight 500. Tiles look varied, like Mass's image grid, with zero images to download.

### 4.5 Typography

- **Geist Sans** (UI) and **Geist Mono** (codes, counts) through `next/font` (self-hosted at build, works offline, no layout shift). Subset: latin + latin-ext (French accents).
- Base UI size is 14 px, like Mass's compact feel. Inputs are always 16 px (prevents iOS zoom).

| Token | Size / line-height | Weight | Use |
|---|---|---|---|
| `text-xs` | 12 / 16 | 400–500 | meta, chips, captions |
| `text-sm` | 13 / 18 | 400–500 | sidebar, card labels |
| `text-base` | 14 / 20 | 400 | body UI |
| `text-md` | 16 / 24 | 400 | inputs, reading text |
| `text-lg` | 18 / 26 | 500 | section titles ("Semestre 3") |
| `text-xl` | 22 / 28 | 500 | page titles |
| `text-2xl` | 28 / 34 | 500 | hero title (phone) |
| `text-3xl` | 36 / 42 | 500 | hero title (desktop), tile codes |

Headings use `letter-spacing: -0.015em` and weight 500 (Mass headings are light and elegant, never bold).

### 4.6 Spacing, radius, elevation

- Spacing: 4 px base (Tailwind default scale). Page gutters: 16 px phone, 24 px tablet, 32 px desktop. Section gap: 40 px desktop, 32 px phone.
- Radius: `sm` 6 (chips), `md` 8 (buttons, inputs), `lg` 12 (cards, tiles), `xl` 16 (hero, dialogs), `full` (pills, avatars).
- Elevation is mostly borders. Cards use `border` + an inner highlight `inset 0 1px 0 rgb(255 255 255 / .04)`. Overlays (dialog, palette, menus): `0 16px 48px -12px rgb(0 0 0 / .6)` + `backdrop-filter: blur(16px)` on `rgb(20 20 22 / .72)`.
- Glass hero: `linear-gradient(180deg, rgb(255 255 255 / .05), rgb(255 255 255 / .015))` over `surface`, 1 px `border`, radius `xl`, and the chrome book SVG on the right (desktop/tablet), hidden on phones.

### 4.7 Motion

- 150 ms (hover, press), 200 ms (popovers), 250 ms (dialogs and sheets). Easing `cubic-bezier(.2,.8,.2,1)`.
- `prefers-reduced-motion: reduce` → no transforms, opacity transitions only.
- Optional: same-document View Transitions for page changes (Next.js has a view-transitions guide), disabled under reduced motion.

## 5. Layout

> **Updated 2026-11-28:** the sidebar was replaced by a top bar (tablet and desktop) and a bottom tab bar (phones); content width is 80rem on a fluid root size (15 to 20 px). The diagram below is the original Phase 2 layout.

```
Desktop ≥ 1200                               Tablet 810–1199            Phone < 810
┌────────┬──────────────────────────────┐    ┌──────┬────────────────┐   ┌──────────────────┐
│ Logo   │ Title              [+ Add]   │    │ Logo │ Title  [+ Add] │   │ Logo     [⌕] [☰] │
│        │ ┌──────────────────────────┐ │    │      │ ┌────────────┐ │   │ Title    [+ Add] │
│ Home   │ │ HERO + SEARCH     (book) │ │    │ Home │ │HERO+SEARCH │ │   │ ┌──────────────┐ │
│ Favs   │ └──────────────────────────┘ │    │ Favs │ └────────────┘ │   │ │ HERO+SEARCH  │ │
│ Contrib│ Section                      │    │ …    │ Section        │   │ └──────────────┘ │
│ About  │ [tile][tile][tile][tile]     │    │      │ [t][t][t]      │   │ Section          │
│ ────── │ [tile][tile][tile][tile]     │    │      │ [t][t][t]      │   │ [tile] [tile]    │
│ Licence│                              │    │      │                │   │ [tile] [tile]    │
│ Ingé.  │ Section                      │    │      │                │   │                  │
│ Master │ [tile][tile][tile][tile]     │    │ ┌──┐ │                │   │ footer           │
│ ┌────┐ │                              │    │ │CTA│ │               │   └──────────────────┘
│ │CTA │ │ footer                       │    │ └──┘ │                │
└────────┴──────────────────────────────┘    └──────┴────────────────┘
 sidebar 232 px, sticky                       sidebar 200 px              drawer (Base UI Dialog)
 content max 960 px                           grid 3 cols                 grid 2 cols
 grid 4 cols                                                              top bar 56 px, sticky
```

- Sidebar is sticky, full height. The bottom card stays pinned (Mass "Endorsed by" position).
- Breadcrumbs on deep pages: `Informatique / Licence ACAD / L2 / THL` (truncate middle items on phones).
- The phone top bar shows logo, search icon (opens the palette) and menu. The drawer contains the sidebar content.

## 6. Components

Headless primitives from **Base UI** (`@base-ui/react`) for accessibility (focus trap, roving tabindex, ARIA). Styled with Tailwind. Icons: **lucide-react** (1.5 px stroke, matches Mass's line icons).

| Component | Notes / states |
|---|---|
| `AppShell` | sidebar + header + main + footer; skip link "Aller au contenu" |
| `Sidebar`, `NavItem` | active state: `surface-2` background + `accent-text` label + 2 px left bar |
| `TopBar` (phone) | sticky, blurred background |
| `PageHeader` | title, optional breadcrumb, actions slot |
| `Button` | variants `primary` (brand-500, dark text), `secondary` (surface-2 + border), `ghost`, `link`; sizes `sm` 32 / `md` 36 / `lg` 44 px (phone min 44) |
| `IconButton` | always has `aria-label` |
| `SearchHero` | glass card, title, subtitle, `SearchInput` (16 px, ⌘K hint on desktop) |
| `CommandPalette` | cmdk inside a Dialog; groups; empty state shows favorites/recents/commands |
| `TrackPicker` | 3 steps: Program → Track → Year; segmented controls on desktop, full-screen sheet on phone; "Plus tard" skip |
| `ModuleTile` | gradient tile + code + name + meta; star on hover (always visible on touch); whole tile is a link |
| `CollectionCard` | wide card: Drive folder icon, title, scope ("Toute la L2 ACAD"), year badge, "Ouvrir ↗" |
| `ResourceRow` | type chips · title · meta (academic year · credit) · actions: ☆, ⋯ (Report, Copy link), **Ouvrir ↗** |
| `TypeChip` | colored dot + label; also used as filter toggles (pressed state) |
| `YearBadge` | mono `2024-25` |
| `SemesterSection` | heading "Semestre 3" + count + tile grid |
| `FilterBar` | type chips (multi) + academic year select; sticky under the header on module pages |
| `EmptyState` | illustration-free; "Aucune ressource pour ce module — soyez le premier" + primary CTA (contribution form, module picked) |
| `ConfidenceHint` | small "Nom à confirmer" tooltip on inferred/unknown module names |
| `ArchivedNotice` | "Ancien programme" banner for archived modules/tracks |
| `ReportedNotice` | warning chip on reported resources |
| `InstallCard` / `InstallBanner` / `IOSInstallSheet` | see the PWA doc |
| `UpdateToast`, `OfflinePill` | |
| `ThemeToggle` | dark / light / system (menu) |
| `LocaleSwitcher` | FR / EN segmented control |
| `Footer` | links + disclaimer: "Projet étudiant indépendant — non affilié officiellement à l'USTHB." |

## 7. Accessibility (WCAG 2.2 AA)

- Contrast: all text tokens checked against their backgrounds (≥ 4.5:1 body, ≥ 3:1 large text and UI boundaries). An automated check script runs on the token table in CI.
- Keyboard: everything reachable. Visible focus ring `2px solid var(--focus)` with `2px` offset. Palette fully keyboard driven. `Esc` closes overlays.
- Semantics: landmarks (`nav`, `main`, `footer`), one `h1` per page, headings in order, lists for grids (`ul > li > a`).
- Targets: ≥ 44 × 44 px on touch, ≥ 24 × 24 px minimum anywhere (WCAG 2.5.8).
- `lang` on `<html>` per locale. Drive links announce "s'ouvre dans un nouvel onglet".
- Motion: honors `prefers-reduced-motion`.
- Theme: no flash. A tiny inline script in `<head>` sets `data-theme` before paint (see the Next.js guide *Preventing flash before hydration*).
- Automated: `@axe-core/playwright` on every page type, in both themes.

## 8. Content voice

- French first, plain and short. Address students with **"tu"** ("Trouve tes cours", "Tes modules", "Ajoute une ressource"), friendly but not slangy. English uses plain "you".
- Always show the module code with its name: **THL** · Théorie des langages.
- Numbers: "6 ressources", "1 ressource", "Aucune ressource".
- Never promise official status. "Ressources partagées par les étudiants."
