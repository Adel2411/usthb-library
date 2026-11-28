import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "./page-header";

/** Temporary page body for routes delivered in later phases (keeps navigation free of 404s). */
export async function ComingSoon({ locale, title }: { locale: string; title: (t: Awaited<ReturnType<typeof getDictionary>>) => string }) {
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <PageHeader title={title(t)}>
      <p className="text-sm text-fg-muted">{t.home.pageSoon}</p>
    </PageHeader>
  );
}
