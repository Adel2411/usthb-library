"use client";

import { useEffect } from "react";
import { recordRecent } from "./stores";

/**
 * Records "recently opened" resources by delegation: any link carrying data-resource-id
 * (resource rows, drive cards, search results). Keeps those components server-rendered.
 */
export function RecentsTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-resource-id]") : null;
      const id = link?.dataset.resourceId;
      if (id) recordRecent(id);
    };
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("auxclick", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("auxclick", onClick, { capture: true });
    };
  }, []);
  return null;
}
