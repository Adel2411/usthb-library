"use client";

import Link from "next/link";
import { ModuleTile } from "@/components/catalog/module-tile";
import { EmptyState } from "@/components/layout/empty-state";
import { fromCatalog, ResourceRows } from "@/features/catalog/resource-item";
import { routes } from "@/features/catalog/routes";
import { moduleContext, useCatalog } from "@/features/catalog/use-catalog";
import { pick, plural } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";
import type { Catalog } from "@/lib/content/catalog";
import { useStoredValue } from "@/lib/storage";
import { FavoriteButton } from "./favorite-button";
import { favorites, recents } from "./stores";

function ModuleItem({ catalog, id }: { catalog: Catalog; id: string }) {
  const { locale, messages } = useI18n();
  const mod = catalog.modules[id];
  if (!mod) return null;
  const count = catalog.resources.filter((r) => r.t === `module:${id}`).length;
  return (
    <ModuleTile
      href={routes.module(locale, mod.f, id)}
      id={id}
      code={mod.c}
      name={pick(mod.n, locale)}
      meta={moduleContext(catalog, id)}
      countLabel={plural(locale, messages.resource.count, count)}
      empty={count === 0}
      action={<FavoriteButton kind="modules" id={id} label={mod.c} />}
    />
  );
}

const grid = "grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5";

/** Home: recently opened resources (hidden when empty). */
export function HomeRecents() {
  const { locale, messages } = useI18n();
  const items = useStoredValue(recents);
  const { catalog } = useCatalog(items.length > 0);
  if (!catalog || items.length === 0) return null;
  const byId = new Map(catalog.resources.map((r) => [r.id, r]));
  const shown = items.flatMap((i) => byId.get(i.id) ?? []).slice(0, 5);
  if (shown.length === 0) return null;
  return (
    <section aria-labelledby="recents-title" className="flex flex-col gap-2">
      <h2 id="recents-title" className="text-lg text-fg">{messages.recents.title}</h2>
      <ResourceRows resources={shown.map(fromCatalog)} locale={locale} t={messages} />
    </section>
  );
}

/** Home: favorite modules (hidden when empty). */
export function HomeFavorites() {
  const { locale, messages } = useI18n();
  const favs = useStoredValue(favorites);
  const { catalog } = useCatalog(favs.modules.length > 0);
  const ids = catalog ? favs.modules.filter((id) => catalog.modules[id]) : [];
  if (!catalog || ids.length === 0) return null;
  return (
    <section aria-labelledby="favorites-title" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <h2 id="favorites-title" className="text-lg text-fg">{messages.favorites.title}</h2>
        <Link href={`/${locale}/favorites/`} className="text-sm text-accent-text hover:underline">{messages.favorites.seeAll}</Link>
      </div>
      <ul className={grid}>{ids.slice(0, 8).map((id) => <li key={id}><ModuleItem catalog={catalog} id={id} /></li>)}</ul>
    </section>
  );
}

/** Favorites page body. Stale IDs (renamed or removed items) are skipped silently. */
export function FavoritesView() {
  const { locale, messages } = useI18n();
  const favs = useStoredValue(favorites);
  const hasAny = favs.modules.length + favs.resources.length > 0;
  const { catalog, failed } = useCatalog(hasAny);
  if (!hasAny) return <EmptyState title={messages.favorites.title} body={messages.favorites.empty} />;
  if (failed) return <p className="text-sm text-danger">{messages.myTrack.error}</p>;
  if (!catalog) return <p aria-busy="true" className="text-sm text-fg-subtle">{messages.myTrack.loading}</p>;
  const modules = favs.modules.filter((id) => catalog.modules[id]);
  const byId = new Map(catalog.resources.map((r) => [r.id, r]));
  const resources = favs.resources.flatMap((id) => byId.get(id) ?? []);
  if (modules.length + resources.length === 0) return <EmptyState title={messages.favorites.title} body={messages.favorites.empty} />;
  return (
    <>
      {modules.length > 0 && (
        <section aria-labelledby="fav-modules" className="flex flex-col gap-4">
          <h2 id="fav-modules" className="text-lg text-fg">{messages.favorites.modules}</h2>
          <ul className={grid}>{modules.map((id) => <li key={id}><ModuleItem catalog={catalog} id={id} /></li>)}</ul>
        </section>
      )}
      {resources.length > 0 && (
        <section aria-labelledby="fav-resources" className="flex flex-col gap-2">
          <h2 id="fav-resources" className="text-lg text-fg">{messages.favorites.resources}</h2>
          <ResourceRows resources={resources.map(fromCatalog)} locale={locale} t={messages} />
        </section>
      )}
    </>
  );
}
