"use client";

import { Command } from "cmdk";
import { ArrowUpRight, BookOpen, FileText, Heart, Languages, Layers, PlusCircle, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { switchLocalePath } from "@/features/locale/locale";
import { format, plural } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";
import { cn } from "@/lib/cn";
import { useStoredValue } from "@/lib/storage";
import { myTrack, recordRecent } from "@/features/personal/stores";
import { orderedGroups, type Hit } from "./engine";
import { useSearch } from "./use-search";

const kindIcon = { module: BookOpen, track: Layers, resource: FileText } as const;
const iconClass = "size-4 shrink-0 text-fg-subtle";

/**
 * Search input + grouped results with full keyboard support (cmdk handles combobox semantics).
 * Used inline on the home hero and inside the ⌘K palette.
 */
export function SearchCommand({ query, onQueryChange, onDone, autoFocus, showCommands, variant }: {
  query: string;
  onQueryChange: (q: string) => void;
  /** Called after navigating/opening something (closes the palette). */
  onDone?: () => void;
  autoFocus?: boolean;
  /** Empty-query shortcuts (palette only). */
  showCommands?: boolean;
  variant: "hero" | "palette";
}) {
  const { locale, messages } = useI18n();
  const t = messages.search;
  const router = useRouter();
  const pathname = usePathname();
  const saved = useStoredValue(myTrack);
  const { status, results } = useSearch(locale, query, saved ? [saved.track] : undefined);
  const hasQuery = query.trim().length > 0;
  const total = results.module.length + results.track.length + results.resource.length;

  const go = (href: string) => {
    router.push(href);
    onDone?.();
  };
  const select = (hit: Hit) => {
    if (hit.kind === "resource") {
      recordRecent(hit.id.slice(2)); // "r:res_…" → "res_…"
      window.open(hit.href, "_blank", "noopener,noreferrer");
      onDone?.();
    } else go(hit.href);
  };

  const headings = { module: t.modules, track: t.tracks, resource: t.resources } as const;
  const groups = orderedGroups(results).map((g) => ({ ...g, heading: headings[g.kind] }));

  const item = "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm text-fg-muted data-[selected=true]:bg-surface-3 data-[selected=true]:text-fg";

  return (
    <Command
      shouldFilter={false}
      loop
      label={t.label}
      className={cn("flex flex-col", variant === "hero" && "relative")}
    >
      <div className={cn("flex items-center gap-2", variant === "hero" ? "h-12 rounded-lg border border-line-strong bg-bg/60 px-3 focus-within:border-brand-500" : "h-14 border-b border-line px-4")}>
        <Search aria-hidden className="size-4 shrink-0 text-fg-subtle" strokeWidth={1.75} />
        <Command.Input
          value={query}
          onValueChange={onQueryChange}
          autoFocus={autoFocus}
          placeholder={variant === "hero" ? t.placeholder : t.shortPlaceholder}
          className="h-full min-w-0 flex-1 bg-transparent text-md text-fg outline-none placeholder:text-fg-subtle"
        />
        {variant === "hero" && <kbd className="hidden rounded-sm border border-line px-1.5 font-mono text-xs text-fg-subtle lg:inline">{t.shortcut}</kbd>}
      </div>

      {/* Always rendered: the input's aria-controls must reference an existing listbox. */}
      <Command.List
          className={cn(
            "overflow-y-auto overscroll-contain p-2",
            !hasQuery && !showCommands && "hidden",
            variant === "hero" ? "absolute inset-x-0 top-full z-30 mt-2 max-h-[min(60vh,28rem)] rounded-lg border border-line bg-surface shadow-overlay" : "max-h-[min(70vh,32rem)]",
          )}
        >
          {hasQuery && status === "loading" && <Command.Loading><p className="px-3 py-3 text-sm text-fg-subtle">{t.loading}</p></Command.Loading>}
          {hasQuery && status === "error" && <p className="px-3 py-3 text-sm text-danger">{t.error}</p>}
          {hasQuery && status === "ready" && total === 0 && (
            <div className="flex flex-col gap-1 px-3 py-3">
              <p className="text-sm text-fg">{format(t.empty, { query: query.trim() })}</p>
              <p className="text-xs text-fg-subtle">{t.emptyHint}</p>
            </div>
          )}

          {groups.map(({ kind, heading, hits }) =>
            (
              <Command.Group key={kind} heading={heading} className="py-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fg-subtle">
                {hits.map((hit) => {
                  const Icon = kindIcon[hit.kind];
                  return (
                    <Command.Item key={hit.id} value={hit.id} onSelect={() => select(hit)} className={item}>
                      <Icon aria-hidden className={iconClass} strokeWidth={1.75} />
                      {hit.code && <span className="w-24 shrink-0 truncate font-mono text-fg">{hit.code}</span>}
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-fg">{hit.name}</span>
                        {hit.context && (
                          <span className="flex flex-wrap gap-1 text-xs text-fg-muted">
                            {hit.also.length > 0
                              ? [hit.context, ...hit.also.map((a) => a.context)].map((c) => <span key={c} className="rounded-full border border-line px-1.5 font-mono">{c}</span>)
                              : <span className="truncate">{hit.context}</span>}
                          </span>
                        )}
                      </span>
                      {hit.kind !== "resource" && hit.resources > 0 && <span className="shrink-0 font-mono text-xs text-fg-muted">{plural(locale, messages.catalog.drives, hit.resources)}</span>}
                      {hit.kind === "resource" && <ArrowUpRight aria-hidden className={iconClass} />}
                    </Command.Item>
                  );
                })}
              </Command.Group>
            ),
          )}

          {!hasQuery && showCommands && (
            <Command.Group heading={t.commands} className="py-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fg-subtle">
              <Command.Item value="favorites" onSelect={() => go(`/${locale}/favorites/`)} className={item}>
                <Heart aria-hidden className={iconClass} strokeWidth={1.75} />
                {t.goFavorites}
              </Command.Item>
              <Command.Item value="contribute" onSelect={() => go(`/${locale}/contribute/`)} className={item}>
                <PlusCircle aria-hidden className={iconClass} strokeWidth={1.75} />
                {t.goContribute}
              </Command.Item>
              <Command.Item value="locale" onSelect={() => go(switchLocalePath(pathname, locale === "fr" ? "en" : "fr"))} className={item}>
                <Languages aria-hidden className={iconClass} strokeWidth={1.75} />
                {t.switchLocale}
              </Command.Item>
            </Command.Group>
          )}
      </Command.List>
    </Command>
  );
}
