import type { Metadata } from "next";
import { OfflineRenderer } from "@/features/pwa/offline-renderer";

// Service-worker fallback for pages not cached while offline (docs/07-pwa-offline.md). Never indexed.
export const metadata: Metadata = { title: "Offline", robots: { index: false, follow: false } };

export default function OfflinePage() {
  return <OfflineRenderer />;
}
