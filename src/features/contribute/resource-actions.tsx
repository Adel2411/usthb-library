"use client";

import { Menu } from "@base-ui/react/menu";
import { ArrowUpRight, Copy, Flag, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import Link from "next/link";
import { routes } from "@/features/catalog/routes";

/** "⋯" menu on a resource: other sources of a merged row, report a problem, copy the Drive link. */
export function ResourceActions({ resourceId, url, title, sources = [] }: { resourceId: string; url: string; title: string; sources?: { url: string; label: string }[] }) {
  const { locale, messages } = useI18n();
  const t = messages.resource;
  const [copied, setCopied] = useState(false);
  const item = "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm text-fg-muted outline-none data-highlighted:bg-surface-3 data-highlighted:text-fg [&_svg]:size-4";

  return (
    <Menu.Root>
      <Menu.Trigger aria-label={`${t.more}: ${title}`} className="flex size-11 items-center justify-center rounded-md text-fg-muted hover:bg-surface-2 hover:text-fg data-popup-open:bg-surface-2">
        <MoreHorizontal aria-hidden className="size-4" strokeWidth={1.75} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="end" className="z-50 outline-none">
          <Menu.Popup className="min-w-52 origin-[var(--transform-origin)] rounded-2xl bg-surface p-1 shadow-[inset_0_0_0_1px_var(--hairline),var(--shadow-sheet)] transition-[opacity,scale] duration-150 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0">
            {sources.map((s) => (
              <Menu.LinkItem key={s.url} className={item} render={<a href={s.url} target="_blank" rel="noopener noreferrer" />}>
                <ArrowUpRight aria-hidden strokeWidth={1.75} />
                {s.label}
              </Menu.LinkItem>
            ))}
            <Menu.LinkItem
              className={item}
              render={<Link href={routes.report(locale, { id: resourceId, url, title })} />}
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
