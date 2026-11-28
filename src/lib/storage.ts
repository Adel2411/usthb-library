// Typed, versioned localStorage values shared across components and tabs. Spec: docs/03-architecture.md §6.
import { useSyncExternalStore } from "react";
import { z } from "zod";

import { storageKey } from "./storage-key";

// Zod 4 probes `new Function` for its JIT; our CSP forbids eval. All client-side parsing goes through here.
z.config({ jitless: true });

export { storageKey };

export type StoredValue<T> = {
  read: () => T;
  write: (value: T) => void;
  subscribe: (onChange: () => void) => () => void;
  fallback: T;
};

export function storedValue<S extends z.ZodType>(name: string, schema: S, fallback: z.infer<S>): StoredValue<z.infer<S>> {
  type T = z.infer<S>;
  const key = storageKey(name);
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T = fallback;

  const read = (): T => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return fallback; // storage blocked (private mode, disabled cookies)
    }
    if (raw === cachedRaw) return cachedValue; // stable snapshot for useSyncExternalStore
    cachedRaw = raw;
    if (raw === null) return (cachedValue = fallback);
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      cachedValue = parsed.success ? parsed.data : fallback;
    } catch {
      cachedValue = fallback; // corrupt value: ignore silently
    }
    return cachedValue;
  };

  const write = (value: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or blocked storage: keep working in memory for this session */
      cachedRaw = JSON.stringify(value);
      cachedValue = value;
    }
    listeners.forEach((notify) => notify());
  };

  const subscribe = (onChange: () => void) => {
    listeners.add(onChange);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) onChange();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    read,
    write,
    subscribe,
    fallback,
  };
}

/** React hook. Returns the fallback during prerender and hydration, then the stored value. */
export function useStoredValue<T>(store: StoredValue<T>): T {
  return useSyncExternalStore(store.subscribe, store.read, () => store.fallback);
}
