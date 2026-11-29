import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { ogCards } from "@/features/og/pages";
import { isLocale, locales } from "@/i18n/config";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(locales.map(async (locale) => (await ogCards(locale)).map((c) => ({ locale, page: c.key }))));
  return all.flat();
}

const logo = readFile(join(process.cwd(), "public/brand/logo-mark.svg"), "base64").then((b) => `data:image/svg+xml;base64,${b}`);
const host = new URL(site.url).host;

/** Social preview, 1200×630, one template for every page (design tokens from globals.css). */
export async function GET(_: Request, { params }: RouteContext<"/og/[locale]/[page]">) {
  const { locale, page } = await params;
  if (!isLocale(locale)) notFound();
  const card = (await ogCards(locale)).find((c) => c.key === page);
  if (!card) notFound();
  const size = card.title.length > 60 ? 60 : card.title.length > 32 ? 72 : 88;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0b0b0c", color: "#ededef", position: "relative" }}>
        <div style={{ position: "absolute", right: -220, top: -260, width: 760, height: 760, borderRadius: 9999, background: "#0a1a22", display: "flex" }} />
        <div style={{ position: "absolute", left: -180, bottom: -380, width: 600, height: 600, borderRadius: 9999, background: "#0e1418", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
          <img src={await logo} width={64} height={64} alt="" />
          <span style={{ fontSize: 34 }}>{site.name}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 1000 }}>
          <span style={{ fontSize: 30, color: "#52c6ee", lineClamp: 1, display: "block" }}>{card.eyebrow}</span>
          <span style={{ fontSize: size, lineHeight: 1.08, letterSpacing: -1.5, lineClamp: 3, display: "block" }}>{card.title}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, color: "#a1a1aa" }}>
          <span>{host}</span>
          <div style={{ display: "flex", width: 120, height: 8, borderRadius: 9999, background: "#00a1e3" }} />
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
