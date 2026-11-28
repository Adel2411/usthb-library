# 07 — PWA and offline

## 0. Implementation map

`src/app/manifest.ts` · `src/sw.ts` (own `tsconfig.sw.json`, WebWorker types) · `scripts/build-sw.ts` (esbuild + `@serwist/build` `injectManifest`, run by `pnpm build`) · `src/features/pwa/` (`pwa-client.tsx` registration + update toast + offline pill + warm-up, `install-card.tsx`, `offline-renderer.tsx`) · `src/app/[locale]/offline/page.tsx`. Serwist core has no built-in `SKIP_WAITING` handler: `src/sw.ts` listens for it. The `controlling` event reloads only when `isUpdate` is true (otherwise the first visit would reload).

## 1. Goals

| Goal | Definition of done |
|---|---|
| Installable | Chrome/Edge/Android show the install option; Lighthouse "installable" passes; iOS users get "Add to Home Screen" instructions |
| Offline browsing | After one online visit, in airplane mode: home, search, every track page, every module page (from catalog), favorites and recents all work |
| Honest offline state | A visible "Hors ligne / Offline" indicator; Drive buttons say that opening needs a connection |
| Fast repeat visits | App shell served from cache; network only for updates |
| Safe updates | A new deploy never breaks an open tab; the user gets a "Nouvelle version — Recharger" toast |

What offline **cannot** do: open Google Drive content. Drive needs the network (or the Drive app's own offline files). The app makes this explicit.

## 2. Web app manifest — `src/app/manifest.ts`

```ts
import type { MetadataRoute } from "next";
import { withBase } from "@/lib/base-path";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: withBase("/"),
    name: "USTHB Library",
    short_name: "USTHB Library",
    description: "Cours, TD, TP et examens de l'USTHB — hors ligne.",
    start_url: withBase("/"),
    scope: withBase("/"),
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B0B0C",
    theme_color: "#0B0B0C",
    lang: "fr",
    categories: ["education", "books"],
    icons: [
      { src: withBase("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: withBase("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: withBase("/icons/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Rechercher", url: withBase("/fr/?search=1") },
      { name: "Mes favoris", url: withBase("/fr/favorites/") },
    ],
  };
}
```

Plus, in the root layout metadata: `appleWebApp: { capable: true, title: "USTHB Library", statusBarStyle: "black-translucent" }`, an `apple-touch-icon` (180 × 180), and a `themeColor` viewport export for both color schemes.

**Icons:** the app uses its own mark, the *colonnade shelf* ([08-design-system.md](08-design-system.md) §2). The official USTHB emblem is not used as the app icon, because the app is a student project, not an official university app. The official logo appears only as a reference ("for USTHB students") on the About page and in the footer disclaimer.

| File | Size | Use |
|---|---|---|
| `src/app/icon.svg` | vector | favicon (`<link rel="icon">`, emitted by Next.js) |
| `src/app/favicon.ico` | 16, 32, 48 | legacy favicon |
| `src/app/apple-icon.png` | 180 × 180, full-bleed square | iOS home screen (iOS rounds the corners) |
| `public/icons/icon-192.png`, `icon-512.png` | rounded tile | manifest `purpose: "any"` |
| `public/icons/icon-maskable-512.png` | full-bleed square, glyph at 72 % | manifest `purpose: "maskable"` (Android adaptive icons) |

## 3. Service worker

### Tooling

The Next.js PWA guide recommends Serwist for offline support. Because the site is a static export, the service worker is built **after** `next build`, from the final `out/` folder:

```
next build                      → out/
node scripts/build-sw.ts
  1. esbuild bundles src/sw.ts  → temporary sw.js (minified, ES2022, no Node globals)
  2. @serwist/build injectManifest({
       swSrc: <temp>/sw.js,
       swDest: "out/sw.js",
       globDirectory: "out",
       globPatterns: PRECACHE_GLOBS,
       modifyURLPrefix: { "": BASE_PATH + "/" },   // URLs under /usthb-library/
       maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
     })
```

This is bundler-agnostic. It does not depend on Turbopack/webpack plugin support, and it sees exactly the files that will be deployed. (`@serwist/cli` offers the same inject step as a CLI. Either works; the script is preferred because esbuild is needed anyway to compile `sw.ts`.)

### Precache (installed with the service worker, versioned by content hash)

| Glob | Why |
|---|---|
| `_next/static/**/*.{js,css,woff2}` | app shell code, styles, fonts (already content-hashed) |
| `{fr,en}/index.html`, `{fr,en}/index.txt` | homes (HTML + RSC payload) |
| `{fr,en}/offline/index.html` + `.txt` | offline fallback renderer |
| `{fr,en}/favorites/index.html` + `.txt` | favorites work offline |
| `index.html` | root locale redirect |
| `data/catalog.json`, `data/*/search.json` | the full catalog and both search indexes |
| `icons/*`, `brand/*`, `manifest.webmanifest`, `favicon.ico` | install assets |

Estimated precache size: 1.0–1.5 MB. It downloads once, in the background, after the first visit.

The roughly 800 other HTML pages are **not** precached (about 15–25 MB). They are cached at runtime as the user visits them, plus the "my track" warm-up below.

### Runtime caching (`src/sw.ts`)

```ts
import { Serwist, NetworkFirst, StaleWhileRevalidate, ExpirationPlugin } from "serwist";

declare const self: ServiceWorkerGlobalScope & { __SW_MANIFEST: (string | PrecacheEntry)[] };

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: false,          // the user decides when to update (toast)
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    { // HTML navigations: fresh when online, cached when offline
      matcher: ({ request }) => request.mode === "navigate",
      handler: new NetworkFirst({
        cacheName: "pages",
        networkTimeoutSeconds: 3,
        plugins: [new ExpirationPlugin({ maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 60 })],
      }),
    },
    { // RSC payloads used by client-side navigation in a static export (*.txt)
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.endsWith(".txt"),
      handler: new StaleWhileRevalidate({
        cacheName: "rsc",
        plugins: [new ExpirationPlugin({ maxEntries: 800, maxAgeSeconds: 60 * 60 * 24 * 60 })],
      }),
    },
    { // static data: catalog and search (also precached; this refreshes between deploys)
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes("/data/"),
      handler: new StaleWhileRevalidate({ cacheName: "data" }),
    },
  ],
  fallbacks: {
    entries: [{
      url: OFFLINE_URL,        // chosen per request: /fr/offline/ or /en/offline/ by path prefix
      matcher: ({ request }) => request.mode === "navigate",
    }],
  },
});

serwist.addEventListeners();
```

Notes:

- Google Drive links are cross-origin navigations in a new tab. The service worker ignores them.
- The exact RSC payload file naming in Next 16 static export (`index.txt`, `__next.*.txt`) must be checked on the built `out/` during implementation. The `.txt` matcher covers both.

### Offline fallback renderer

When a page that is not cached is requested offline, the service worker serves `/{locale}/offline/` **for the requested URL**. The browser address bar keeps the original path (for example `/fr/informatique/m/acad-thl/`).

`OfflineRenderer` (a client component on the offline page):

1. Reads `location.pathname`, strips the base path, and matches it against the route patterns (faculty, track, track-year, module).
2. Loads `catalog.json` from the cache.
3. Renders the same presentational components (`ModuleHeader`, `ResourceList`, `SemesterSection`…) from catalog data.
4. If the route is unknown, it shows "Page non disponible hors ligne" with links to home, favorites and my track.

Result: **every** module and track page is browsable offline, even ones never visited. Visited pages come back with full fidelity from the `pages` cache.

### "My track" warm-up

When a student saves "my track" (and on each app start, at most once a day), the page posts a message to the service worker:

```ts
navigator.serviceWorker.controller?.postMessage({
  type: "WARM_TRACK",
  urls: [trackYearUrl, ...moduleUrlsForThatTrackYear],   // ~10–20 URLs, HTML + .txt
});
```

The service worker fetches them with low priority into `pages` / `rsc`. The student's own semester then has full-fidelity offline pages.

## 4. Registration and updates (`src/features/pwa/`)

```ts
// register once, after load, in a client component in the locale layout
import { Serwist } from "@serwist/window";

const sw = new Serwist(withBase("/sw.js"), { scope: withBase("/"), type: "classic" });
sw.addEventListener("waiting", () => showUpdateToast(() => sw.messageSkipWaiting()));
sw.addEventListener("controlling", () => window.location.reload());
void sw.register();
```

- Registration only in production builds (`process.env.NODE_ENV === "production"`), never in `next dev`.
- GitHub Pages sends `Cache-Control: max-age=600` for every file. The browser bypasses the HTTP cache for `sw.js` update checks when `updateViaCache: "none"` is set (the default for the script itself), so a deploy reaches users within one navigation or about 24 hours at worst.
- The update toast: "Nouvelle version disponible — Recharger". Clicking it sends `SKIP_WAITING`, and the page reloads once the new worker takes control.

## 5. Install experience

- **Android / desktop Chromium:** capture `beforeinstallprompt`, call `preventDefault()`, and show our own "Installer l'app" card at the bottom of the sidebar (desktop) or a dismissible banner after the second visit (phone). On click: `prompt()`. Hide it after `appinstalled`, or for 30 days after a dismissal (`ul:v1:installDismissedAt`).
- **iOS Safari:** no prompt API. Detect iOS and non-standalone mode, then show a one-time sheet: "Touchez Partager puis *Sur l'écran d'accueil*".
- **Already installed** (`display-mode: standalone`): never show install UI.

## 6. Connectivity indicator

- `useOnlineStatus()`: `navigator.onLine` plus `online`/`offline` events, confirmed by a failed `fetch` of a tiny same-origin file when the browser claims to be online but requests fail.
- Optional: enable `experimental.useOffline` in `next.config.ts` and use `useOffline()` from `next/offline`. It retries soft navigations automatically when the network returns. Evaluate it in the PWA phase; it is not required.
- Offline UI: a small pill in the top bar ("Hors ligne"). Drive buttons get a tooltip "Connexion requise pour ouvrir Drive". The "Add a resource" CTA is disabled with an explanation, because Google Forms needs the network.

## 7. Storage budget and eviction

- Precache ~1.5 MB + runtime caches capped by `ExpirationPlugin` (≈ 25 MB worst case).
- Call `navigator.storage.persist()` after install (`appinstalled`) to reduce eviction risk. The app works without it.
- iOS can evict PWA storage after weeks without use. The app then simply reloads everything on the next online visit.

## 8. Testing (Playwright)

1. Build and serve `out/` with the production base path.
2. Visit home, wait for `navigator.serviceWorker.ready`.
3. `context.setOffline(true)`.
4. Navigate to a never-visited module URL → the offline renderer shows the module and its resources.
5. Search `thl` → results appear.
6. Toggle a favorite → it persists across reload (offline).
7. Deploy a new build (change the content hash) → the update toast appears → reload → new version.
