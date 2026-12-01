import "server-only";

// Satori needs TTF/OTF/WOFF (not WOFF2). Google Fonts serves TTF to clients that don't ask for WOFF2,
// which is the same source next/font uses at build time. Loaded once per build process.
const CSS = "https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@500;700&family=DM+Sans:wght@400;500&family=DM+Mono:wght@500&display=swap";

type Weight = 400 | 500 | 600 | 700;
export type OgFont = { name: string; data: ArrayBuffer; weight: Weight; style: "normal" };

let fonts: Promise<OgFont[]> | undefined;

async function load(): Promise<OgFont[]> {
  const css = await (await fetch(CSS)).text();
  const faces = [...css.matchAll(/font-family: '([^']+)';[^}]*?font-weight: (\d+);[^}]*?src: url\(([^)]+\.ttf)\)/g)];
  if (faces.length < 5) throw new Error(`og fonts: expected 5 faces, got ${faces.length}`);
  return Promise.all(
    faces.map(async ([, name = "", weight, url = ""]) => ({
      name,
      data: await (await fetch(url)).arrayBuffer(),
      weight: Number(weight) as Weight,
      style: "normal" as const,
    })),
  );
}

export function ogFonts(): Promise<OgFont[]> {
  fonts ??= load();
  fonts.catch(() => (fonts = undefined));
  return fonts;
}
