import { beforeEach, describe, expect, it, vi } from "vitest";

const memory = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v) });
vi.stubGlobal("window", { addEventListener: vi.fn(), removeEventListener: vi.fn() });

const s = await import("@/features/personal/stores");

describe("personal stores", () => {
  beforeEach(() => memory.clear());

  it("toggles favorites, newest first", () => {
    s.toggleFavorite("modules", "acad-thl");
    s.toggleFavorite("modules", "acad-bdd");
    expect(s.favorites.read().modules).toEqual(["acad-bdd", "acad-thl"]);
    s.toggleFavorite("modules", "acad-thl");
    expect(s.favorites.read().modules).toEqual(["acad-bdd"]);
  });

  it("keeps the 10 most recent unique resources", () => {
    for (let i = 0; i < 12; i++) s.recordRecent(`res_${i}`, i);
    s.recordRecent("res_5", 99);
    const list = s.recents.read();
    expect(list).toHaveLength(10);
    expect(list[0]).toEqual({ id: "res_5", at: 99 });
    expect(list.filter((r) => r.id === "res_5")).toHaveLength(1);
  });

  it("rejects an invalid saved track", () => {
    memory.set("ul:v1:myTrack", JSON.stringify({ faculty: "informatique", track: "licence-acad", year: "l9" }));
    expect(s.myTrack.read()).toBeNull();
  });

  it("knows the current semester parity", () => {
    expect(s.isOddSemesterTime(new Date(2026, 9, 1))).toBe(true); // October
    expect(s.isOddSemesterTime(new Date(2027, 0, 15))).toBe(true); // January
    expect(s.isOddSemesterTime(new Date(2027, 2, 1))).toBe(false); // March
  });
});

describe("parseOfflinePath", async () => {
  const { parseOfflinePath } = await import("@/features/pwa/offline-renderer");
  it.each([
    ["/usthb-library/fr/informatique/m/acad-thl/", { kind: "module", faculty: "informatique", module: "acad-thl" }],
    ["/usthb-library/en/informatique/licence-acad/l2/", { kind: "trackYear", faculty: "informatique", track: "licence-acad", year: "l2" }],
    ["/usthb-library/fr/informatique/licence-acad/", { kind: "track", faculty: "informatique", track: "licence-acad" }],
    ["/usthb-library/fr/offline/", { kind: "other" }],
    ["/usthb-library/fr/", { kind: "other" }],
  ])("%s", (path, expected) => {
    expect(parseOfflinePath(path, "/usthb-library")).toEqual(expected);
  });
});
