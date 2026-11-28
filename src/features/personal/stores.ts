// Device-only personal state (no account). docs/03-architecture.md §6.
import { z } from "zod";
import { storedValue } from "@/lib/storage";
import { YearId } from "@/lib/content/schemas";

export const MyTrack = z.object({ faculty: z.string(), track: z.string(), year: YearId });
export type MyTrack = z.infer<typeof MyTrack>;
export const myTrack = storedValue("myTrack", MyTrack.nullable(), null);

export const Favorites = z.object({ modules: z.array(z.string()), resources: z.array(z.string()) });
export type Favorites = z.infer<typeof Favorites>;
export const favorites = storedValue("favorites", Favorites, { modules: [], resources: [] });

export function toggleFavorite(kind: keyof Favorites, id: string) {
  const current = favorites.read();
  const list = current[kind];
  favorites.write({ ...current, [kind]: list.includes(id) ? list.filter((x) => x !== id) : [id, ...list] });
}

export const MAX_RECENTS = 10;
export const Recents = z.array(z.object({ id: z.string(), at: z.number() }));
export const recents = storedValue("recents", Recents, []);

export function recordRecent(id: string, now = Date.now()) {
  recents.write([{ id, at: now }, ...recents.read().filter((r) => r.id !== id)].slice(0, MAX_RECENTS));
}

/** Odd semester (S1, S3…) from September to January, even from February to August. */
export const isOddSemesterTime = (date = new Date()) => date.getMonth() >= 8 || date.getMonth() === 0;
