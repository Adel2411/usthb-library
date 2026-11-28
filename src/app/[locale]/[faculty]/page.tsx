import { ComingSoon } from "@/components/layout/coming-soon";
import { getFaculty, staticParams } from "@/lib/content/queries";
import { pick } from "@/i18n/format";
import { isLocale } from "@/i18n/config";

export const dynamicParams = false;
export const generateStaticParams = staticParams.faculties;

// Placeholder until Phase 3 (browse pages).
export default async function FacultyPage({ params }: PageProps<"/[locale]/[faculty]">) {
  const { locale, faculty } = await params;
  const name = getFaculty(faculty).name;
  return <ComingSoon locale={locale} title={() => (isLocale(locale) ? pick(name, locale) : name.fr)} />;
}
