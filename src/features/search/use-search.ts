"use client";

import MiniSearch from "minisearch";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { withBase } from "@/lib/base-path";
import { searchIndex, type GroupedHits } from "./engine";
import { searchOptions, type SearchDoc } from "./options";

// One parsed index per locale per session.
const indexes = new Map<Locale, Promise<MiniSearch<SearchDoc>>>();

export function loadIndex(locale: Locale): Promise<MiniSearch<SearchDoc>> {
  let promise = indexes.get(locale);
  if (!promise) {
    promise = fetch(withBase(`/data/${locale}/search.json`))
      .then((res) => {
        if (!res.ok) throw new Error(`search index: HTTP ${res.status}`);
        return res.text();
      })
      .then((json) => MiniSearch.loadJSONAsync<SearchDoc>(json, searchOptions));
    promise.catch(() => indexes.delete(locale)); // allow a retry later
    indexes.set(locale, promise);
  }
  return promise;
}

/** Warm the index after first paint so the first keystroke is instant. */
export function usePrefetchIndex(locale: Locale) {
  useEffect(() => {
    const run = () => void loadIndex(locale).catch(() => {});
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(run, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 2000);
    return () => clearTimeout(id);
  }, [locale]);
}

export type SearchState = { status: "idle" | "loading" | "ready" | "error"; results: GroupedHits };

const EMPTY: GroupedHits = { module: [], track: [], resource: [] };

export function useSearch(locale: Locale, query: string, myTracks?: string[]): SearchState {
  const [index, setIndex] = useState<MiniSearch<SearchDoc> | null>(null);
  const [failed, setFailed] = useState(false);
  const wanted = query.trim().length > 0;

  useEffect(() => {
    if (!wanted || index) return;
    let alive = true;
    loadIndex(locale).then(
      (loaded) => {
        if (alive) setIndex(loaded);
      },
      () => {
        if (alive) setFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [wanted, index, locale]);

  if (!wanted) return { status: index ? "ready" : "idle", results: EMPTY };
  if (!index) return { status: failed ? "error" : "loading", results: EMPTY };
  return { status: "ready", results: searchIndex(index, query, { myTracks }) };
}
