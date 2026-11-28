"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n/i18n-provider";

/** Phone drawer. Content is rendered on the server and passed in. Closes on navigation. */
export function MobileNav({ children }: { children: React.ReactNode }) {
  const { messages } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  if (open && openedAt !== pathname) setOpen(false); // route changed while open

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setOpenedAt(pathname);
      }}
    >
      <Dialog.Trigger aria-label={messages.nav.openMenu} className="flex size-11 items-center justify-center rounded-md text-fg-muted hover:bg-surface-2 hover:text-fg">
        <Menu aria-hidden className="size-5" strokeWidth={1.75} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 end-0 z-50 flex w-[min(20rem,85vw)] flex-col gap-4 border-s border-line bg-bg-subtle p-4 shadow-overlay transition-transform duration-250 ease-out-soft data-ending-style:translate-x-full data-starting-style:translate-x-full rtl:data-ending-style:-translate-x-full rtl:data-starting-style:-translate-x-full">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-sm text-fg-muted">{messages.nav.main}</Dialog.Title>
            <Dialog.Close aria-label={messages.nav.closeMenu} className="flex size-11 items-center justify-center rounded-md text-fg-muted hover:bg-surface-2 hover:text-fg">
              <X aria-hidden className="size-5" strokeWidth={1.75} />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
