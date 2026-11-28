# 15. UX research and redesign decisions

Date: 2026-11-28. Scope: the whole app, after Phase 8. Each decision below states the problem seen, the evidence and the reference it follows.

## 1. Audit of the Phase 8 build

Screens reviewed: home, track, year, module, favorites, contribute, about, at 375, 768, 1280 and 2000 px wide.

| # | Problem | Where | Why it matters |
|---|---|---|---|
| A1 | Content stuck at 960 px while the window is 2000 px: about half the screen is empty | every page on large screens | wasted space, small text on big monitors, the page looks unfinished |
| A2 | Home shows 6 blocks (hero, search, examples, my track, 3 program grids with 17 tiles, contribute banner) | home | too many choices at once: slower first action (Hick's law) |
| A3 | Theme and language toggles always visible in the sidebar | sidebar, phone drawer | settings changed once take permanent space next to navigation |
| A4 | "Browse" lists programs (Licence, Ingénieur, Master) and then specialty tiles, but students think "I'm in L2", then "ACAD" | sidebar, home | the first question asked is not the one students can answer first |
| A5 | 250 px sidebar for only 4 destinations | desktop | a sidebar suits many destinations; here it mostly frames empty space |
| A6 | Phone navigation hidden behind a hamburger menu | phones | hidden navigation is used less and found later |
| A7 | Long sentences and em-dashes in the interface copy | everywhere | harder to scan, and a style the owner rejected |
| A8 | Three theme options (dark, light, system) | theme toggle | the brief is dark first with light as the only alternative |

## 2. Decisions

### D1. One task on the home page: search

- **Change:** home = logo mark, one headline, one search field, one row of year shortcuts. "Your modules", "Recently opened" and "Favorites" appear below only once they exist. Program grids move to Browse. The contribute banner leaves home (the header button stays on every page).
- **Evidence:** Trésor ESI, the reference library for ESI students, opens on a title and a single search field ("Recherche par module… ex : ALSDS") with year links in the header; nothing else above the fold. Google's home page follows the same rule. Hick's law: decision time grows with the number of choices.
- **Reference:** Trésor ESI (tresor.cse.club), NN/g on search-dominant users and progressive disclosure.

### D2. Top bar on large screens, bottom tab bar on phones

- **Change:** remove the sidebar. Tablets and desktops get a sticky top bar: logo, Browse, Saved, Contribute, search, settings. Phones get a top bar (logo, search) and a bottom tab bar with 4 destinations: Home, Browse, Saved, Settings.
- **Evidence:** 4 destinations only. Material 3 recommends a navigation bar for 3 to 5 destinations on compact screens and a navigation drawer for larger sets. Apple's HIG uses tab bars for top-level sections. Steven Hoober's observations show most phone use is one-handed with the thumb, so primary actions belong at the bottom. 89% of phones in Algeria run Android (StatCounter, mid-2026), where the bottom navigation bar is the platform norm.
- **Reference:** Material 3 navigation bar, Apple HIG tab bars, Trésor ESI top bar, Edtly (single column, no sidebar).

### D3. Settings live on a Settings page

- **Change:** theme (Dark, Light) and language (English, Français) move to `/settings/`. Defaults: dark and English. No "system" option.
- **Evidence:** both are set once. Android, iOS and most web apps keep them under Settings. Edtly shows no toggles on its main screen.
- **Reference:** Material settings pattern, Edtly.

### D4. Browse by year first, then specialty

- **Change:** Browse asks, in order: cycle (Licence, Ingénieur, Master), then year (L1, L2…), then shows the specialties of that year (L2: ACAD, ISIL, SIGL). Year shortcuts on home jump straight into Browse at that year.
- **Evidence:** every student knows their year; many L1 students have no specialty yet (L1 is common). The faculty's own timetable page lists "Emploi du temps L2 ACAD, L3 ACAD…" (year + specialty). Trésor ESI navigates by year (1CP, 2CP, 1CS…). Edtly asks "What do you study?" then the system (LMD or Engineering) before anything else.
- **Reference:** finfo.usthb.dz timetables, Trésor ESI, Edtly.

### D5. The layout scales with the screen

- **Change:** the root font size grows smoothly from 15 px on phones to 18 px on very large screens (`clamp()`), so text, spacing and tiles scale together. Content width grows to 1200 px (Mass's desktop breakpoint) and grids add columns as space allows. At 320 px wide nothing scrolls sideways.
- **Evidence:** A1. WCAG 2.2 1.4.4 (text resize) and 1.4.10 (reflow at 320 CSS px).
- **Reference:** Mass breakpoints (1200 / 810), WCAG 2.2.

### D6. Fewer words

- **Change:** headlines of 3 to 6 words, one-sentence descriptions, no em-dashes anywhere in the interface. English first, French kept.
- **Evidence:** users scan rather than read (NN/g). The Ministry asked universities in April 2025 to move first-year scientific teaching to English, so English is becoming the working language of incoming students.
- **Reference:** NN/g "How users read on the web", market study ([16-market-study.md](16-market-study.md)).

### D7. Mobile first, accessible everywhere

- **Change:** styles are written for 320 px first. Touch targets stay at 44 px or more. Every page is tested at 320, 360, 375, 390, 414, 768, 820, 1024, 1280, 1440, 1920 and 2560 px wide, in both themes, with axe (WCAG 2.2 AA) and no sideways scrolling.
- **Evidence:** students open the site from shared links in group chats on Android phones; desktops are secondary.

## 3. Status

All decisions D1 to D7 are implemented (2026-11-28). Proof: `tests/e2e/responsive.spec.ts` checks 9 pages at 12 widths (320 to 2560 px) for sideways scrolling, and runs axe (WCAG 2.2 AA) at 320, 768 and 1440 px in both themes; the full suite also passes on WebKit (iPhone, Safari).

## 4. What stays

- Dark, calm Mass look: glass hero, gradient tiles with monospaced codes, a single blue accent (#00A1E3).
- Search that understands codes (THL, SYS.EXP1), offline mode, favorites, my track, prefilled contribution form.

## 5. Sources

- Trésor ESI: <https://tresor.cse.club/>
- Edtly (Micro Club): <https://edtly.microclub.info/en>
- USTHB Faculty of Computer Science timetables: <https://finfo.usthb.dz/etudes/emploi-du-temps>
- Material 3, navigation bar: <https://m3.material.io/components/navigation-bar/guidelines>
- Apple HIG, tab bars: <https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- Steven Hoober, how people hold phones: <https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php>
- NN/g, progressive disclosure: <https://www.nngroup.com/articles/progressive-disclosure/>
- NN/g, how users read on the web: <https://www.nngroup.com/articles/how-users-read-on-the-web/>
- WCAG 2.2: <https://www.w3.org/TR/WCAG22/>
- StatCounter, mobile OS share in Algeria: <https://gs.statcounter.com/os-market-share/mobile/algeria>
