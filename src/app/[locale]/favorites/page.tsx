import { ComingSoon } from "@/components/layout/coming-soon";

// Placeholder until its phase lands (docs/14-phases.md).
export default async function Page({ params }: PageProps<"/[locale]/favorites">) {
  const { locale } = await params;
  return <ComingSoon locale={locale} title={(t) => t.nav.favorites} />;
}
