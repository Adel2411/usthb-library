"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ModuleTile } from "@/components/catalog/module-tile";
import { ResourceRow } from "@/components/catalog/resource-row";
import { SemesterSection } from "@/components/catalog/semester-section";
import { EmptyState } from "@/components/layout/empty-state";
import { routes } from "@/features/catalog/routes";
import { moduleContext, useCatalog } from "@/features/catalog/use-catalog";
import { ResourceActions } from "@/features/contribute/resource-actions";
import { FavoriteButton } from "@/features/personal/favorite-button";
import { format, pick, plural } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";
import { basePath } from "@/lib/base-path";
import type { Catalog } from "@/lib/content/catalog";

export type OfflineRoute =
  | { kind: "module"; faculty: string; module: string }
  | { kind: "trackYear"; faculty: string; track: string; year: string }
  | { kind: "track"; faculty: string; track: string }
  | { kind: "other" };

/** Map a requested path (with base path) to the page it stands for. */
export function parseOfflinePath(pathname: string, base = basePath): OfflineRoute {
  const [, , faculty, a, b] = pathname.slice(base.length).split("/");
  if (faculty && a === "m" && b) return { kind: "module", faculty, module: b };
  if (faculty && a && b) return { kind: "trackYear", faculty, track: a, year: b };
  if (faculty && a && a !== "offline") return { kind: "track", faculty, track: a };
  return { kind: "other" };
}

const usePathnameSnapshot = () => useSyncExternalStore(() => () => {}, () => window.location.pathname, () => "");

/**
 * Served by the service worker in place of any page that isn't cached while offline.
 * The address bar keeps the requested URL, so the page is rebuilt from the cached catalog.
 */
export function OfflineRenderer() {
  const { locale, messages } = useI18n();
  const t = messages.pwa;
  const pathname = usePathnameSnapshot();
  const route = parseOfflinePath(pathname);
  const { catalog, failed } = useCatalog(route.kind !== "other");

  const fallback = (
    <EmptyState
      title={t.offlineTitle}
      body={t.offlineBody}
      action={
        <div className="flex gap-3 text-sm">
          <Link href={routes.home(locale)} className="text-accent-text underline underline-offset-4">{messages.nav.home}</Link>
          <Link href={`/${locale}/favorites/`} className="text-accent-text underline underline-offset-4">{messages.nav.favorites}</Link>
        </div>
      }
    />
  );

  if (route.kind === "other" || failed) return fallback;
  if (!catalog) return <p aria-busy="true" className="text-sm text-fg-subtle">{t.offlineLoading}</p>;
  return <OfflineView catalog={catalog} route={route} fallback={fallback} />;
}

function OfflineView({ catalog, route, fallback }: { catalog: Catalog; route: Exclude<OfflineRoute, { kind: "other" }>; fallback: React.ReactNode }) {
  const { locale, messages } = useI18n();
  const count = (id: string) => catalog.resources.filter((r) => r.t === `module:${id}`).length;
  const tile = (id: string, meta: string) => {
    const mod = catalog.modules[id];
    if (!mod) return null;
    const n = count(id);
    return (
      <li key={id}>
        <ModuleTile href={routes.module(locale, mod.f, id)} id={id} code={mod.c} name={pick(mod.n, locale)} meta={meta} countLabel={plural(locale, messages.resource.count, n)} empty={n === 0} action={<FavoriteButton kind="modules" id={id} label={mod.c} />} />
      </li>
    );
  };

  if (route.kind === "module") {
    const mod = catalog.modules[route.module];
    if (!mod) return fallback;
    const resources = catalog.resources.filter((r) => r.t === `module:${route.module}`);
    return (
      <>
        <header className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 font-mono text-3xl text-fg">{mod.c}<FavoriteButton kind="modules" id={route.module} label={mod.c} /></h1>
          <p className="text-lg text-fg-muted">{pick(mod.n, locale)}</p>
          <p className="text-sm text-fg-subtle">{moduleContext(catalog, route.module)}</p>
        </header>
        {resources.length === 0 ? (
          <EmptyState title={messages.empty.moduleTitle} body={messages.empty.moduleBody} />
        ) : (
          <ul>
            {resources.map((r) => (
              <li key={r.id}>
                <ResourceRow
                  resourceId={r.id}
                  title={r.ti}
                  url={r.u}
                  types={r.ty.map((id) => ({ id, label: messages.resource.types[id] }))}
                  academicYear={r.ay}
                  contributor={r.co}
                  reportedLabel={r.st === "reported" ? messages.notice.reported : undefined}
                  openLabel={messages.resource.open}
                  newTabLabel={messages.resource.opensInNewTab}
                  actions={<><FavoriteButton kind="resources" id={r.id} label={r.ti} /><ResourceActions resourceId={r.id} url={r.u} title={r.ti} /></>}
                />
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  const track = catalog.tracks.find((tr) => tr.id === route.track);
  if (!track) return fallback;

  if (route.kind === "trackYear") {
    const year = track.y.find((y) => y.id === route.year);
    if (!year) return fallback;
    const label = `${year.id.toUpperCase()} ${track.c}`;
    return (
      <>
        <h1 className="text-2xl font-normal text-fg"><span className="font-mono">{label}</span> · {pick(track.n, locale)}</h1>
        {year.s.map((s) => (
          <SemesterSection key={s.id} id={s.id} title={format(messages.semester.label, { n: s.id.slice(1) })} count={plural(locale, messages.catalog.modules, s.m.length)}>
            {s.m.map((id) => tile(id, `${label} · ${s.id.toUpperCase()}`))}
          </SemesterSection>
        ))}
      </>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-normal text-fg"><span className="font-mono">{track.c}</span> · {pick(track.n, locale)}</h1>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {track.y.map((y) => (
          <li key={y.id}>
            <Link href={routes.trackYear(locale, track.f, y.from ?? track.id, y.id)} className="flex rounded-lg border border-line bg-surface p-4 font-mono text-2xl text-fg hover:border-line-strong">
              {y.id.toUpperCase()}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
