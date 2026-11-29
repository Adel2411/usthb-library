"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { CatalogProblem } from "@/config/forms";
import { routes } from "@/features/catalog/routes";
import { moduleContext, useCatalog } from "@/features/catalog/use-catalog";
import { pick } from "@/i18n/format";
import type { Dictionary } from "@/i18n/get-dictionary";
import { useI18n } from "@/i18n/i18n-provider";
import { withBase } from "@/lib/base-path";
import type { Catalog } from "@/lib/content/catalog";
import { currentAcademicYear } from "@/lib/content/schemas";
import { sendForm } from "@/lib/forms";
import { Chip, ChipGroup, describedBy, Field, Honeypot, inputClass } from "./fields";

type Subject = { key: string; label: string; page: string; kind: "module" | "track" | "catalog" };

const problemsFor: Record<Subject["kind"], readonly CatalogProblem[]> = {
  module: ["wrong-name", "wrong-semester", "not-taught", "outdated", "other"],
  track: ["missing-module", "wrong-name", "not-taught", "outdated", "other"],
  catalog: ["missing-track", "missing-module", "other"],
};

/** What the report is about, from ?module=… or ?track=…&year=… (anything else: the catalog in general). */
function subjectOf(catalog: Catalog, params: URLSearchParams, locale: "fr" | "en", fallback: string): Subject {
  const moduleId = params.get("module") ?? "";
  const mod = catalog.modules[moduleId];
  if (mod) {
    const context = moduleContext(catalog, moduleId);
    return { key: `module:${moduleId}`, kind: "module", label: `${mod.c} · ${pick(mod.n, locale)}${context ? ` (${context})` : ""}`, page: routes.module(locale, mod.f, moduleId) };
  }
  const track = catalog.tracks.find((t) => t.id === params.get("track"));
  if (track) {
    const year = track.y.find((y) => y.id === params.get("year"))?.id;
    const label = `${year ? `${year.toUpperCase()} ` : ""}${track.c} · ${pick(track.n, locale)}`;
    return { key: `track:${track.id}${year ? `:${year}` : ""}`, kind: "track", label, page: year ? routes.trackYear(locale, track.f, track.id, year) : routes.track(locale, track.f, track.id) };
  }
  return { key: "catalog", kind: "catalog", label: fallback, page: routes.home(locale) };
}

/** "2026-2027", "2025-2026"… down to 2015-2016. */
function academicYears(): string[] {
  const newest = Number(currentAcademicYear().slice(0, 4));
  return Array.from({ length: newest - 2015 + 1 }, (_, i) => `${newest - i}-${newest - i + 1}`);
}

export function CatalogReport({ t }: { t: Dictionary["report"] }) {
  const { catalog, failed } = useCatalog();
  if (failed) return <p className="text-sm text-danger">{t.failed}</p>;
  if (!catalog) return <p className="text-sm text-fg-muted" aria-live="polite">{t.loading}</p>;
  return <Form t={t} catalog={catalog} />;
}

function Form({ t, catalog }: { t: Dictionary["report"]; catalog: Catalog }) {
  const { locale } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const subject = subjectOf(catalog, params, locale, t.subjectCatalog);
  const problems = problemsFor[subject.kind];
  const [problem, setProblem] = useState<CatalogProblem>(problems[0] ?? "other");
  const [academicYear, setAcademicYear] = useState(currentAcademicYear());
  const [details, setDetails] = useState("");
  const [trap, setTrap] = useState("");
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const detailsError = tried && details.trim().length < 10 && t.whatIsTrueError;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTried(true);
    if (details.trim().length < 10) {
      document.getElementById("cr-details")?.focus();
      return;
    }
    if (trap) return setStatus("sent");
    setStatus("sending");
    try {
      await sendForm("report", {
        resource_id: subject.key,
        url: new URL(withBase(subject.page as `/${string}`), location.origin).toString(),
        problem,
        details: `[${academicYear || "?"}] ${details}`,
      });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent")
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface p-5 shadow-inset">
        <CheckCircle2 aria-hidden className="size-6 text-success" strokeWidth={1.75} />
        <p className="text-lg text-fg">{t.sentTitle}</p>
        <p className="text-sm text-fg-muted">{t.sent}</p>
        <Button onClick={() => router.back()}>{t.back}</Button>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="relative flex flex-col gap-6 rounded-xl border border-line bg-surface p-5 shadow-inset sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg text-fg">{t.catalogTitle}</h2>
        <p className="text-sm text-fg-muted">{t.catalogIntro}</p>
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-medium text-fg">{t.subject}</p>
        <p className="text-md text-fg">{subject.label}</p>
      </div>

      <ChipGroup legend={t.problem}>
        {problems.map((p) => (
          <Chip key={p} type="radio" name="catalog-problem" checked={problem === p} onChange={() => setProblem(p)}>{t.catalogProblems[p]}</Chip>
        ))}
      </ChipGroup>

      <Field id="cr-year" label={t.academicYear}>
        <Select id="cr-year" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {academicYears().map((y) => <option key={y} value={y}>{y}</option>)}
          <option value="">{t.notSure}</option>
        </Select>
      </Field>

      <Field id="cr-details" label={t.whatIsTrue} hint={t.whatIsTrueHint} error={detailsError}>
        <textarea
          id="cr-details"
          rows={4}
          maxLength={500}
          className={`${inputClass} py-3`}
          placeholder={t.whatIsTruePlaceholder}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          aria-invalid={!!detailsError}
          aria-describedby={describedBy("cr-details", t.whatIsTrueHint, detailsError)}
        />
      </Field>

      <Honeypot value={trap} onChange={setTrap} />

      <div className="flex flex-col items-start gap-2">
        <Button type="submit" variant="primary" size="lg" disabled={status === "sending"}>
          {status === "sending" ? t.sending : t.submit}
        </Button>
        {status === "failed" && <p role="alert" className="text-sm text-danger">{t.failed}</p>}
      </div>
    </form>
  );
}
