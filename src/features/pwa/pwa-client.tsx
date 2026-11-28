"use client";

import { Serwist } from "@serwist/window";
import { RefreshCw, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { routes } from "@/features/catalog/routes";
import { loadCatalog } from "@/features/catalog/use-catalog";
import { myTrack } from "@/features/personal/stores";
import { useI18n } from "@/i18n/i18n-provider";
import { withBase } from "@/lib/base-path";
import { useStoredValue } from "@/lib/storage";
import { useOnline } from "./online-status";

/**
 * Registers the service worker (production builds only), shows the update toast and the offline pill,
 * and warms the cache with the student's own pages ("my track").
 */
export function PwaClient() {
  const { locale, messages } = useI18n();
  const t = messages.pwa;
  const online = useOnline();
  const saved = useStoredValue(myTrack);
  const [update, setUpdate] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const sw = new Serwist(withBase("/sw.js"), { scope: withBase("/"), type: "classic" });
    sw.addEventListener("waiting", () => setUpdate(() => () => sw.messageSkipWaiting()));
    // Reload only when a new version takes over, not on the very first install (clientsClaim).
    sw.addEventListener("controlling", (event) => {
      if (event.isUpdate) window.location.reload();
    });
    void sw.register();
  }, []);

  useEffect(() => {
    if (!saved || !online || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    void Promise.all([navigator.serviceWorker.ready, loadCatalog()]).then(([registration, catalog]) => {
      if (cancelled) return;
      const year = catalog.tracks.find((tr) => tr.id === saved.track)?.y.find((y) => y.id === saved.year);
      if (!year) return;
      const pages = [routes.trackYear(locale, saved.faculty, year.from ?? saved.track, saved.year), ...year.s.flatMap((s) => s.m.map((m) => routes.module(locale, saved.faculty, m)))];
      registration.active?.postMessage({ type: "WARM_URLS", urls: pages.map((p) => withBase(p as `/${string}`)) });
    }, () => {});
    return () => {
      cancelled = true;
    };
  }, [saved, online, locale]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
      {!online && (
        <p role="status" title={t.offlineHint} className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-muted shadow-overlay">
          <WifiOff aria-hidden className="size-3.5" strokeWidth={1.75} />
          {t.offline} · <span className="text-fg-subtle">{t.offlineHint}</span>
        </p>
      )}
      {update && (
        <div role="status" className="pointer-events-auto flex items-center gap-3 rounded-lg border border-line bg-surface-2 py-2 ps-4 pe-2 text-sm text-fg shadow-overlay">
          {t.updateAvailable}
          <Button size="sm" variant="primary" onClick={update}>
            <RefreshCw aria-hidden />
            {t.reload}
          </Button>
        </div>
      )}
    </div>
  );
}
