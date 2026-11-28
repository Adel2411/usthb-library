> **Updated 2026-11-28:** navigation and home follow [15-ux-research.md](15-ux-research.md) (top bar and phone tab bar, search-first home, year-first Browse, Settings page). Where this file differs, 15 wins.

# 09 — UX flows and page specs

## 1. Sitemap

```
/                                → locale redirect (saved locale → navigator.languages → fr)
/{fr|en}/                        Home
/{fr|en}/{faculty}/              Faculty            /fr/informatique/
/{fr|en}/{faculty}/{track}/      Track              /fr/informatique/licence-acad/
/{fr|en}/{faculty}/{track}/{y}/  Track-year         /fr/informatique/licence-acad/l2/
/{fr|en}/{faculty}/m/{module}/   Module             /fr/informatique/m/acad-thl/
/{fr|en}/browse/                 Browse: year first, then specialty (docs/15-ux-research.md D4)
/{fr|en}/favorites/              Favorites
/{fr|en}/settings/               Settings: my track, theme (dark, light), language (English default)
/{fr|en}/contribute/             Contribute
/{fr|en}/about/                  About
/{fr|en}/offline/                Offline fallback (not linked; served by the service worker)
```

Inherited years link to the source track-year with context. *L1* under ACAD → `/fr/informatique/licence-l1/l1/?from=licence-acad`; the page shows a "Tronc commun — L1 Informatique" note and a back link to ACAD. One canonical URL per page; no duplicate content.

With one active faculty, `/{locale}/` shows the faculty content directly (no extra click), and the faculty page stays reachable for completeness and for the future.

## 2. Key flows

### F-A. First visit, wants exams for one module (search path) — 3 interactions

1. Land on `/fr/`. The search field is visible; on desktop it is focusable with `/` or ⌘K.
2. Type `algo` → results show **ALGO1 · Algorithmique et SD 1 (L1 · S1)** first. Tap.
3. Module page: resources listed newest first; tap the "Examens" chip (optional), tap **Ouvrir ↗** → Drive opens.

### F-B. First visit, browse path

1. Home → "Parcourir" section: three program cards (Licence, Ingénieur, Master), each listing its tracks as chips ("L1", "ACAD", "ISIL", "SIGL").
2. Tap **ACAD** → track page with year cards (L1 tronc commun, L2, L3). Tap **L2**.
3. Track-year page: collection drives on top (whole-year drives), then "Semestre 3" and "Semestre 4" tile grids. Tap a tile → module page → **Ouvrir ↗**.

### F-C. Set "my track" (once)

- Prompted softly on the home page (an inline card, not a modal): "Quel est ton parcours ? Accède directement à tes modules." Choose Program → Track → Year. Saved.
- Also available from the sidebar ("Mon parcours"), the palette ("Changer mon parcours") and the track-year page header ("Définir comme mon parcours").

### F-D. Returning student — 2 interactions

1. Open the installed app → home shows **"Tes modules — L2 ACAD"** with the current semester first (auto: Sep–Jan → odd semester, Feb–Jul → even semester; switchable tabs), plus "Récemment ouverts".
2. Tap a module → **Ouvrir ↗**. (Or tap a recent resource: 1 interaction.)

### F-E. Contribute

1. On a module page with few or no resources: **Ajouter une ressource** (header button or empty-state CTA).
2. The prefilled Google Form opens in a new tab (module ID, track, year, semester already set).
3. Contributor pastes the Drive link, title, content types, optional credit → Submit. The confirmation reminds them about link sharing settings.
4. After moderation (≤ 48 h), the resource appears with their credit.

The `/contribute/` page explains: what to share, how to set Drive sharing to "Anyone with the link — Viewer", what not to share (paid books, personal data), and the moderation delay. It has the generic (non-prefilled) form button.

### F-F. Report a broken link

Resource row → ⋯ → **Signaler un problème** → prefilled Form B opens (resource ID + URL). Two taps + one choice.

### F-G. Offline

- Top bar shows "Hors ligne". Search, browsing, favorites and recents work. Pages not cached render through the offline renderer.
- Tapping **Ouvrir ↗** offline: the link still opens (the Drive app may have offline copies); a toast explains that Drive needs a connection.

### F-H. Install

- Android/desktop: the "Installer l'app" card in the sidebar, or a banner after the second visit on phones.
- iOS: a one-time "Ajouter à l'écran d'accueil" sheet.

## 3. Page specs

### Home `/{locale}/`

Order (phone and desktop):

1. **Hero** (glass card): H1 "Trouve tes cours, TD et examens." / "Find your courses, tutorials and exams." · subtitle "Ressources partagées par les étudiants de l'USTHB · Informatique" · **search input** · hint chips with real examples (THL · ALGO2 · BDD · M1 SII).
2. **My track** block: either the track picker card (not set) or "Tes modules — {track} · {semester}" with a semester switch and a module tile grid.
3. **Récemment ouverts** (hidden when empty): up to 5 resource rows.
4. **Favoris** (hidden when empty): up to 8 module tiles + "Tout voir".
5. **Parcourir**: program cards → track chips.
6. **Contribuer** banner: "Tu as un Drive utile ? Partage-le en 1 minute."

### Track `/{locale}/{faculty}/{track}/`

- Header: `Licence · ACAD` + full name + department.
- Year cards (L1 inherited with a "Tronc commun" badge, L2, L3): module count + resource count per year.
- Collection drives scoped to the whole track.

### Track-year `/{locale}/{faculty}/{track}/{year}/`

- Header: `L2 ACAD` · actions: "Définir comme mon parcours", "Ajouter une ressource".
- **Drives complets** (collections for this year): `CollectionCard` list.
- **Semestre 3**, **Semestre 4**: `ModuleTile` grids (4/3/2 columns). Each tile shows the resource count; a zero-count tile reads "Aucune ressource" in subtle text (still clickable, to contribute).

### Module `/{locale}/{faculty}/m/{module}/`

- Header: big mono code **THL**, name, `L2 ACAD · S4` (+ "Aussi en : …" when the module is shared), confidence hint if needed, ☆ favorite, "Ajouter une ressource".
- `FilterBar`: type chips with counts (Cours 3 · TD 2 · Examens 4…), academic year select ("Toutes les années" default).
- `ResourceRow` list, sorted by academic year desc, then type order (Examens, Corrigés, TD, TP, Cours, Résumés, Projets, Livres), then title.
- Below: **Drives de l'année** — collection drives of the module's track-year (often contain this module too).
- Empty state with prefilled CTA.
- Footer note: "Liens partagés par la communauté. Signale tout lien mort."

### Favorites `/{locale}/favorites/`

Client-rendered from `localStorage` + catalog. Two sections: modules (tiles) and resources (rows). Empty state explains the star.

### About `/{locale}/about/`

What it is, how it works (diagram of the pipeline in plain words), moderators/credits, official USTHB links (faculty site, timetables, exam schedules, ENT, virtual campus), disclaimer, takedown contact, GitHub link, license.

## 4. Wireframe — module page (phone)

```
┌────────────────────────────────┐
│ ◧ USTHB Library      ⌕   ☰    │
├────────────────────────────────┤
│ Informatique › ACAD › L2       │
│                                │
│ THL                        ☆   │
│ Théorie des langages           │
│ L2 ACAD · Semestre 4           │
│ [+ Ajouter une ressource]      │
│                                │
│ (Tout 9)(Examens 4)(TD 2)(Cours 3) →│
│ [Toutes les années ▾]          │
│ ─────────────────────────────  │
│ ●Examens ●Corrigés             │
│ EMD 2024-2025 + corrigés       │
│ 2024-25 · Club Algo   ☆ ⋯ [Ouvrir ↗] │
│ ─────────────────────────────  │
│ ●TD                            │
│ Séries de TD                   │
│ 2023-24               ☆ ⋯ [Ouvrir ↗] │
│ …                              │
│ Drives de l'année              │
│ ┌────────────────────────────┐ │
│ │ ▣ Drive L2 ACAD 2024-2025  │ │
│ │   Toute la L2     [Ouvrir ↗]│ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

## 5. Empty, error and edge states

| Situation | Behavior |
|---|---|
| Module with 0 resources | Empty state + prefilled CTA; tile shows "Aucune ressource" |
| Track year with 0 resources overall | Banner "Ce parcours a besoin de contributeurs" + CTA |
| Search with no results | "Aucun résultat pour « xyz »" + suggestions: check spelling, try the code, browse programs, propose a resource |
| Archived module / track | "Ancien programme" banner; still listed under "Ancien programme" on track pages |
| Reported resource | Warning chip "Signalé — peut être indisponible" |
| Catalog failed to load (favorites page, offline renderer) | Inline error + retry |
| JavaScript disabled | All static pages render and all Drive links work (they are plain `<a>`). Search, favorites and my track need JS; a `<noscript>` note says so |
