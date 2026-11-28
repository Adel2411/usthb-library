"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import { SearchCommand } from "./search-command";
import { usePrefetchIndex } from "./use-search";

/** Inline search on the home hero. Results drop down under the input. */
export function HeroSearch() {
  const { locale } = useI18n();
  const [query, setQuery] = useState("");
  usePrefetchIndex(locale);
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") setQuery("");
      }}
    >
      <SearchCommand variant="hero" query={query} onQueryChange={setQuery} onDone={() => setQuery("")} />
    </div>
  );
}
