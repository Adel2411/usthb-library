/// <reference lib="webworker" />
// Service worker (Serwist). Built after `next build` by scripts/build-sw.ts. docs/07-pwa-offline.md.
import { CacheFirst, ExpirationPlugin, NetworkFirst, Serwist, StaleWhileRevalidate, type PrecacheEntry } from "serwist";

declare const self: ServiceWorkerGlobalScope & { __SW_MANIFEST: (PrecacheEntry | string)[] };
declare const BASE_PATH: string; // injected by esbuild `define`

const DAY = 60 * 60 * 24;
const offlinePage = (locale: "fr" | "en") => `${BASE_PATH}/${locale}/offline/index.html`;
const localeOf = (url: URL) => (url.pathname.startsWith(`${BASE_PATH}/en/`) ? "en" : "fr");

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: { cleanURLs: false, directoryIndex: "index.html" },
  skipWaiting: false, // the page asks the user first (update toast), then sends SKIP_WAITING
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      // Hashed build assets not in the precache (other routes' chunks): immutable, cache on first use.
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith(`${BASE_PATH}/_next/static/`),
      handler: new CacheFirst({ cacheName: "static", plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 365 * DAY })] }),
    },
    {
      // HTML pages: fresh when online, cached copy when offline.
      matcher: ({ request }) => request.mode === "navigate",
      handler: new NetworkFirst({
        cacheName: "pages",
        networkTimeoutSeconds: 3,
        plugins: [new ExpirationPlugin({ maxEntries: 400, maxAgeSeconds: 60 * DAY })],
      }),
    },
    {
      // RSC payloads used by client-side navigation in a static export.
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.endsWith(".txt"),
      handler: new StaleWhileRevalidate({
        cacheName: "rsc",
        plugins: [new ExpirationPlugin({ maxEntries: 800, maxAgeSeconds: 60 * DAY })],
      }),
    },
    {
      // Catalog and search indexes (also precached; refreshed between deploys).
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith(`${BASE_PATH}/data/`),
      handler: new StaleWhileRevalidate({ cacheName: "data" }),
    },
  ],
  fallbacks: {
    entries: (["fr", "en"] as const).map((locale) => ({
      url: offlinePage(locale),
      matcher: ({ request }: { request: Request }) => request.mode === "navigate" && localeOf(new URL(request.url)) === locale,
    })),
  },
});

self.addEventListener("message", (event) => {
  const data = event.data as { type?: string; urls?: unknown } | undefined;
  if (data?.type === "SKIP_WAITING") void self.skipWaiting();
  // "My track" warm-up: cache the student's own pages for full-fidelity offline use.
  if (data?.type === "WARM_URLS" && Array.isArray(data.urls)) {
    const urls = data.urls.filter((u): u is string => typeof u === "string" && u.startsWith(`${BASE_PATH}/`)).slice(0, 60);
    event.waitUntil(
      caches.open("pages").then((cache) =>
        Promise.all(
          urls.map(async (u) => {
            if (await cache.match(u)) return;
            const res = await fetch(u).catch(() => undefined);
            if (res?.ok) await cache.put(u, res);
          }),
        ),
      ),
    );
  }
});

serwist.addEventListeners();
