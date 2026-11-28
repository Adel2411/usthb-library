"use client";

import { Menu } from "@base-ui/react/menu";
import { Copy, Flag, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import { withBase } from "@/lib/base-path";
import { reportFormUrl } from "@/lib/forms";

/** "⋯" menu on a resource: report a problem (prefilled Form B), copy the Drive link. */
export function ResourceActions({ resourceId, url, title }: { resourceId: string; url: string; title: string }) {
  const { locale, messages } = useI18n();
  const t = messages.resource;
  const [copied, setCopied] = useState(false);
  const report = reportFormUrl(resourceId, url);
  const item = "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-sm px-3 text-sm text-fg-muted outline-none data-highlighted:bg-surface-3 data-highlighted:text-fg [&_svg]:size-4";

  return (
    <Menu.Root>
      <Menu.Trigger aria-label={`${t.more} — ${title}`} className="flex size-11 items-center justify-center rounded-md text-fg-subtle hover:bg-surface-2 hover:text-fg data-popup-open:bg-surface-2">
        <MoreHorizontal aria-hidden className="size-4" strokeWidth={1.75} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="end" className="z-50 outline-none">
          <Menu.Popup className="min-w-52 origin-[var(--transform-origin)] rounded-lg border border-line bg-surface p-1 shadow-overlay transition-[opacity,scale] duration-150 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0">
            <Menu.LinkItem
              className={item}
              href={report ?? withBase(`/${locale}/contribute/#report`)}
              {...(report ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <Flag aria-hidden strokeWidth={1.75} />
              {t.report}
            </Menu.LinkItem>
            <Menu.Item
              className={item}
              closeOnClick={false}
              onClick={() => {
                void navigator.clipboard?.writeText(url).then(() => setCopied(true));
              }}
            >
              <Copy aria-hidden strokeWidth={1.75} />
              {copied ? t.copied : t.copyLink}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
