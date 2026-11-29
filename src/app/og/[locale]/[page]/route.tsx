import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { toneFor } from "@/components/catalog/module-tile";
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

// Dark theme tokens (src/app/globals.css). Images are always dark, like the default theme.
const c = {
  bg: "#0b0b0c",
  surface: "#141416",
  surface2: "#1a1a1d",
  line: "rgba(255,255,255,0.07)",
  lineStrong: "rgba(255,255,255,0.13)",
  fg: "#ededef",
  muted: "#a1a1aa",
  subtle: "#8b8b95",
  accent: "#52c6ee",
};

const logo = readFile(join(process.cwd(), "public/brand/logo-mark.svg"), "base64").then((b) => `data:image/svg+xml;base64,${b}`);
const host = new URL(site.url).host;

/** Fewer characters, bigger type: the title stays readable in a small mobile preview. */
const titleSize = (title: string) => (title.length <= 20 ? 80 : title.length <= 34 ? 68 : 56);
const codeSize = (code: string) => (code.length <= 3 ? 116 : code.length <= 5 ? 92 : code.length <= 7 ? 72 : 54);

/** The design system's module tile (docs/08-design-system.md §4.4), scaled up. */
function Tile({ tile, logoSrc }: { tile: OgTile; logoSrc: string }) {
  const [a, b] = toneFor(tile.kind === "code" ? tile.seed : tile.kind === "icon" ? tile.icon : "usthb-library");
  const rgba = (rgb: string, alpha: number) => `rgba(${rgb.split(" ").join(",")},${alpha})`;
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
        backgroundImage: `radial-gradient(circle at 0% 0%, ${rgba(a, 0.3)}, transparent 70%), radial-gradient(circle at 100% 100%, ${rgba(b, 0.24)}, transparent 65%)`,
        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.05)",
      }}
    >
      {tile.kind === "code" && <span style={{ fontFamily: "Geist Mono", fontWeight: 500, fontSize: codeSize(tile.text), letterSpacing: "-0.02em", color: c.fg }}>{tile.text}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
      {tile.kind === "logo" && <img src={logoSrc} width={144} height={144} alt="" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
      {tile.kind === "icon" && <img src={iconDataUrl(tile.icon, c.accent)} width={128} height={128} alt="" />}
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
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 64, padding: 72, backgroundColor: c.bg, color: c.fg, fontFamily: "Geist" }}>
        <div style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
            <img src={logoSrc} width={48} height={48} alt="" />
            <span style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.01em" }}>{site.name}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {card.chips.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
                {card.chips.map((chip) => (
                  <span key={chip} style={{ display: "flex", alignItems: "center", height: 44, padding: "0 18px", borderRadius: 10, border: `2px solid ${c.lineStrong}`, backgroundColor: c.surface2, fontSize: 22, fontWeight: 500, color: c.muted }}>
                    {chip}
                  </span>
                ))}
              </div>
            )}
            <span style={{ display: "block", fontSize: titleSize(card.title), fontWeight: 600, lineHeight: 1.06, letterSpacing: "-0.02em", lineClamp: 3 }}>{card.title}</span>
            {card.description && card.title.length <= 34 && <span style={{ display: "block", marginTop: 24, fontSize: 28, lineHeight: 1.35, color: c.muted, lineClamp: 2 }}>{card.description}</span>}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 22 }}>
            <span style={{ fontFamily: "Geist Mono", fontWeight: 500, color: c.subtle }}>{host}</span>
            {card.stat && (
              <span style={{ display: "flex", alignItems: "center", gap: 10, color: c.accent, fontWeight: 500 }}>
                <span style={{ width: 10, height: 10, borderRadius: 9999, backgroundColor: c.accent }} />
                {card.stat}
              </span>
            )}
          </div>
        </div>

        <Tile tile={card.tile} logoSrc={logoSrc} />
      </div>
    ),
    { width: 1200, height: 630, fonts: await ogFonts() },
  );
}
