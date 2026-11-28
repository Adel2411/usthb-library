"use client";

import { Download, Share } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/i18n-provider";
import { storedValue, useStoredValue } from "@/lib/storage";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const dismissedAt = storedValue("installDismissedAt", z.number().nullable(), null);
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

const subscribeStandalone = (cb: () => void) => {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", cb);
  return () => media.removeEventListener("change", cb);
};
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/**
 * "Installer l'app" card in the sidebar/drawer: native prompt on Chromium, instructions on iOS.
 * Hidden once installed or for 30 days after "Plus tard".
 */
export function InstallCard() {
  const { messages } = useI18n();
  const t = messages.pwa;
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const standalone = useSyncExternalStore(subscribeStandalone, isStandalone, () => true);
  const ios = useSyncExternalStore(() => () => {}, isIos, () => false);
  const dismissed = useStoredValue(dismissedAt);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => {
      setPrompt(null);
      void navigator.storage?.persist?.();
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (standalone || (dismissed !== null && now - dismissed < THIRTY_DAYS) || (!prompt && !ios)) return null;

  return (
    <section className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3">
      <h2 className="flex items-center gap-2 text-sm text-fg">
        {prompt ? <Download aria-hidden className="size-4 text-accent-text" strokeWidth={1.75} /> : <Share aria-hidden className="size-4 text-accent-text" strokeWidth={1.75} />}
        {prompt ? t.install : t.iosTitle}
      </h2>
      <p className="text-xs text-fg-subtle">{prompt ? t.installBody : t.iosBody}</p>
      <div className="flex gap-2">
        {prompt && (
          <Button size="sm" variant="secondary" onClick={() => void prompt.prompt().then(() => setPrompt(null))}>
            {t.install}
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => dismissedAt.write(Date.now())}>
          {t.dismiss}
        </Button>
      </div>
    </section>
  );
}
