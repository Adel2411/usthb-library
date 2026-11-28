import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { notFound } from "next/navigation";

// Phase 2 placeholder: the real home (search, my track, browse) lands in Phases 3–5.
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface bg-[linear-gradient(180deg,rgb(255_255_255/0.05),rgb(255_255_255/0.015))] p-6 shadow-inset md:p-8">
      <h1 className="max-w-[18ch] text-2xl text-fg lg:text-3xl">{t.home.title}</h1>
      <p className="text-sm text-fg-muted">{t.home.subtitle}</p>
      <p className="text-sm text-fg-subtle">{t.home.soon}</p>
    </section>
  );
}
