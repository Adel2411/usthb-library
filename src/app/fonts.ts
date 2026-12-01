import { DM_Mono, DM_Sans, Host_Grotesk } from "next/font/google";

// Halo type: Host Grotesk for headings and the wordmark, DM Sans for text, DM Mono for codes and data.
// "latin" covers English and French. Only the two faces above the fold are preloaded; DM Mono loads on demand.
// Same setup as Edtly (lib/fonts.ts).
export const hostGrotesk = Host_Grotesk({ variable: "--font-host-grotesk", subsets: ["latin"], display: "swap" });
export const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" });
export const dmMono = DM_Mono({ variable: "--font-dm-mono", weight: ["400", "500"], subsets: ["latin"], display: "swap", preload: false });
export const fontVariables = `${hostGrotesk.variable} ${dmSans.variable} ${dmMono.variable}`;
