"use client";

import { Dialog } from "@base-ui/react/dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { useI18n } from "@/i18n/i18n-provider";
import { SettingsForm } from "./settings-form";

/** Light mode and French, one tap from the top bar on every screen (glass sheet). */
export function PreferencesSheet() {
  const { messages } = useI18n();
  const t = messages.settings;
  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label={t.display} className="icon-button">
        <SlidersHorizontal aria-hidden className="size-5" strokeWidth={1.75} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="glass fixed inset-x-2 bottom-2 z-50 flex flex-col gap-5 rounded-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-[opacity,translate] duration-200 data-ending-style:translate-y-4 data-ending-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:opacity-0 md:inset-x-auto md:end-4 md:top-16 md:bottom-auto md:w-96">
          <div className="flex items-center justify-between">
            <Dialog.Title className="section-title">{t.display}</Dialog.Title>
            <Dialog.Close aria-label={t.close} className="icon-button">
              <X aria-hidden className="size-5" strokeWidth={1.75} />
            </Dialog.Close>
          </div>
          <SettingsForm compact />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
