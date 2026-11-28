"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import { cn } from "@/lib/cn";
import { SearchCommand } from "./search-command";

// One palette per page, opened from several triggers (sidebar, phone top bar, keyboard).
let paletteOpen = false;
const listeners = new Set<() => void>();
function setPaletteOpen(open: boolean) {
  paletteOpen = open;
  listeners.forEach((notify) => notify());
}
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};
const usePaletteOpen = () => useSyncExternalStore(subscribe, () => paletteOpen, () => false);

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** Header button that opens the palette: icon on phones, field look-alike from tablet up. */
export function SearchTrigger() {
  const { messages } = useI18n();
  const t = messages.search;
  return (
    <button
      type="button"
      aria-label={t.open}
      aria-haspopup="dialog"
      onClick={() => setPaletteOpen(true)}
      className={cn(
        // Phones: icon only. Tablet and up: a search field look-alike with the shortcut hint.
        "flex size-11 items-center justify-center gap-2 rounded-md text-fg-muted hover:text-fg md:h-10 md:w-56 md:justify-start md:border md:border-line md:bg-surface md:px-3 md:text-sm md:hover:border-line-strong lg:w-64",
      )}
    >
      <Search aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
      <span className="hidden flex-1 text-start md:inline">{t.shortPlaceholder}</span>
      <kbd className="hidden font-mono text-xs md:inline">{t.shortcut}</kbd>
    </button>
  );
}

/** The ⌘K / Ctrl+K / "/" palette dialog. Mount once (AppShell). */
export function CommandPalette() {
  const { messages } = useI18n();
  const t = messages.search;
  const open = usePaletteOpen();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      } else if (e.key === "/" && !isTyping(e.target)) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setPaletteOpen(next);
        if (!next) setQuery("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-0 z-50 flex flex-col bg-surface transition-[opacity,scale] duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 md:inset-x-0 md:top-[12vh] md:bottom-auto md:mx-auto md:w-[min(40rem,calc(100vw-2rem))] md:rounded-xl md:border md:border-line md:shadow-overlay md:data-ending-style:scale-98 md:data-starting-style:scale-98">
          <Dialog.Title className="sr-only">{t.label}</Dialog.Title>
          <SearchCommand
            variant="palette"
            query={query}
            onQueryChange={setQuery}
            onDone={() => {
              setPaletteOpen(false);
              setQuery("");
            }}
            autoFocus
            showCommands
          />
          <Dialog.Close className="m-2 self-end rounded-md px-3 py-2 text-sm text-fg-muted hover:bg-surface-2 md:hidden">{t.close}</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
