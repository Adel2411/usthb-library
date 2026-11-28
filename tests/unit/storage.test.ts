import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { storedValue } from "@/lib/storage";

const memory = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
});
vi.stubGlobal("window", { addEventListener: vi.fn(), removeEventListener: vi.fn() });

describe("storedValue", () => {
  beforeEach(() => memory.clear());
  const theme = storedValue("test-theme", z.enum(["dark", "light"]), "dark");

  it("returns the fallback when nothing is stored", () => {
    expect(theme.read()).toBe("dark");
  });

  it("writes versioned JSON, notifies subscribers, and reads it back", () => {
    const onChange = vi.fn();
    const unsubscribe = theme.subscribe(onChange);
    theme.write("light");
    expect(memory.get("ul:v1:test-theme")).toBe('"light"');
    expect(onChange).toHaveBeenCalledOnce();
    expect(theme.read()).toBe("light");
    unsubscribe();
  });

  it("ignores corrupt or invalid values", () => {
    memory.set("ul:v1:test-theme", "{not json");
    expect(theme.read()).toBe("dark");
    memory.set("ul:v1:test-theme", '"purple"');
    expect(theme.read()).toBe("dark");
  });

  it("returns a stable snapshot while the raw value is unchanged", () => {
    const list = storedValue("test-list", z.array(z.string()), []);
    list.write(["a"]);
    expect(list.read()).toBe(list.read());
  });
});
