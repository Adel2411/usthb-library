import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { ogFonts } from "@/features/og/fonts";
import { iconDataUrl } from "@/features/og/icons";
import { ogCards, type OgTile } from "@/features/og/pages";
import { isLocale, locales } from "@/i18n/config";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(locales.map(async (locale) => (await ogCards(locale)).map((c) => ({ locale, page: c.key }))));
  return all.flat();
}

// Halo dark tokens (src/app/globals.css). Images are always dark, like the default theme.
const c = {
  bg: "#05080F",
  surface: "#0C1320",
  line: "rgba(190,220,250,0.12)",
  lineStrong: "rgba(190,220,250,0.22)",
  glass: "rgba(130,190,240,0.06)",
  fg: "#EEF3FA",
  muted: "#9AA6BD",
  brand: "#00A1E3",
  glow: "#7FD3F5",
  halo: "rgba(0,161,227,0.36)",
};

const logo = readFile(join(process.cwd(), "public/brand/u-mark-dark.svg"), "base64").then((b) => `data:image/svg+xml;base64,${b}`);
const glow = readFile(join(process.cwd(), "public/brand/glow.svg"), "base64").then((b) => `data:image/svg+xml;base64,${b}`);
const host = new URL(site.url).host;

/** Fewer characters, bigger type: the title stays readable in a small mobile preview. */
const titleSize = (title: string) => (title.length <= 20 ? 80 : title.length <= 34 ? 68 : 56);
const codeSize = (code: string) => (code.length <= 3 ? 116 : code.length <= 5 ? 92 : code.length <= 7 ? 72 : 54);

/** The design system's module tile (docs/08-design-system.md §4, .tile-face), scaled up. */
function Tile({ tile, glowSrc }: { tile: OgTile; glowSrc: string }) {
  return (
    <div
      style={{
        width: 360,
        height: 360,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 32,
        border: `2px solid ${c.line}`,
        backgroundColor: c.surface,
        backgroundImage: "radial-gradient(circle at 0% 0%, rgba(0,161,227,0.32), transparent 65%), radial-gradient(circle at 100% 100%, rgba(127,211,245,0.14), transparent 60%)",
        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.08)",
      }}
    >
      {tile.kind === "code" && <span style={{ fontFamily: "DM Mono", fontWeight: 500, fontSize: codeSize(tile.text), letterSpacing: "-0.02em", color: c.fg }}>{tile.text}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
      {tile.kind === "logo" && <img src={glowSrc} width={300} height={300} alt="" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
      {tile.kind === "icon" && <img src={iconDataUrl(tile.icon, c.glow)} width={128} height={128} alt="" />}
    </div>
  );
}

/** Social preview, 1200×630. One template for every page: brand, context, title, then the tile on the right. */
export async function GET(_: Request, { params }: RouteContext<"/og/[locale]/[page]">) {
  const { locale, page } = await params;
  if (!isLocale(locale)) notFound();
  const card = (await ogCards(locale)).find((x) => x.key === page);
  if (!card) notFound();
  const logoSrc = await logo;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 64, padding: 72, backgroundColor: c.bg, backgroundImage: `radial-gradient(70% 90% at 80% 40%, ${c.halo}, transparent 70%)`, color: c.fg, fontFamily: "DM Sans" }}>
        <div style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
            {/* marginBottom lifts the U onto the text baseline: Satori aligns the image to the line box, which includes the descender. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
            <img src={logoSrc} width={30} height={30} alt="" style={{ marginRight: -14, marginBottom: 13 }} />
            <span style={{ fontFamily: "Host Grotesk", fontSize: 42, fontWeight: 700, letterSpacing: "-0.035em" }}>STHB</span>
            <span style={{ fontFamily: "Host Grotesk", fontSize: 42, fontWeight: 500, letterSpacing: "-0.035em", opacity: 0.72, marginLeft: -6 }}>Library</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {card.chips.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
                {card.chips.map((chip) => (
                  <span key={chip} style={{ display: "flex", alignItems: "center", height: 44, padding: "0 18px", borderRadius: 10, border: `2px solid ${c.lineStrong}`, backgroundColor: c.glass, fontSize: 22, fontWeight: 500, color: c.muted }}>
                    {chip}
                  </span>
                ))}
              </div>
            )}
            <span style={{ display: "block", fontFamily: "Host Grotesk", fontSize: titleSize(card.title), fontWeight: 500, lineHeight: 1.06, letterSpacing: "-0.04em", lineClamp: 3 }}>{card.title}</span>
            {card.description && card.title.length <= 34 && <span style={{ display: "block", marginTop: 24, fontSize: 28, lineHeight: 1.35, color: c.muted, lineClamp: 2 }}>{card.description}</span>}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 22 }}>
            <span style={{ fontFamily: "DM Mono", fontWeight: 500, color: c.muted }}>{host}</span>
            {card.stat && (
              <span style={{ display: "flex", alignItems: "center", gap: 10, color: c.glow, fontWeight: 500 }}>
                <span style={{ width: 10, height: 10, borderRadius: 9999, backgroundColor: c.brand }} />
                {card.stat}
              </span>
            )}
          </div>
        </div>

        <Tile tile={card.tile} glowSrc={await glow} />
      </div>
    ),
    { width: 1200, height: 630, fonts: await ogFonts() },
  );
}
