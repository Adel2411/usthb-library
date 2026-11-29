"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { reportProblems, type ReportProblem } from "@/config/forms";
import { routes } from "@/features/catalog/routes";
import type { Dictionary } from "@/i18n/get-dictionary";
import { useI18n } from "@/i18n/i18n-provider";
import { normalizeDriveUrl } from "@/lib/drive";
import { sendForm } from "@/lib/forms";
import { CatalogReport } from "./catalog-report-form";
import { Chip, ChipGroup, Field, Honeypot, inputClass } from "./fields";

const box = "flex flex-col items-start gap-3 rounded-xl border border-line bg-surface p-5 shadow-inset";

/**
 * /report/: a resource (?id=res_…&url=…&title=…, from its ⋯ menu) or the catalog itself
 * (?module=…, ?track=…&year=…, or nothing: a missing specialty or module).
 */
export function ReportForm({ t }: { t: Dictionary["report"] }) {
  const params = useSearchParams();
  return params.has("id") ? <ResourceReport t={t} /> : <CatalogReport t={t} />;
}

function ResourceReport({ t }: { t: Dictionary["report"] }) {
  const { locale } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const url = normalizeDriveUrl(params.get("url") ?? "")?.url ?? "";
  const title = (params.get("title") ?? "").slice(0, 120);
  const [problem, setProblem] = useState<ReportProblem>("dead");
  const [details, setDetails] = useState("");
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  if (!/^res_[a-z0-9]{10}$/.test(id) || !url)
    return (
      <div className={box}>
        <p className="text-sm text-fg-muted">{t.missing}</p>
        <Link href={routes.home(locale)} className={buttonClass()}>{t.home}</Link>
      </div>
    );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (trap) return setStatus("sent");
    setStatus("sending");
    try {
      await sendForm("report", { resource_id: id, url, problem, details });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent")
    return (
      <div role="status" className={box}>
        <CheckCircle2 aria-hidden className="size-6 text-success" strokeWidth={1.75} />
        <p className="text-lg text-fg">{t.sentTitle}</p>
        <p className="text-sm text-fg-muted">{t.sent}</p>
        <Button onClick={() => router.back()}>{t.back}</Button>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="relative flex flex-col gap-6 rounded-xl border border-line bg-surface p-5 shadow-inset sm:p-6">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-medium text-fg">{t.resource}</p>
        {title && <p className="text-md text-fg">{title}</p>}
        <a href={url} target="_blank" rel="noopener noreferrer" className="truncate text-sm text-accent-text underline underline-offset-4">{url}</a>
      </div>

      <ChipGroup legend={t.problem}>
        {reportProblems.map((p) => (
          <Chip key={p} type="radio" name="problem" checked={problem === p} onChange={() => setProblem(p)}>{t.problems[p]}</Chip>
        ))}
      </ChipGroup>

      <Field id="r-details" label={t.details}>
        <textarea id="r-details" rows={3} maxLength={500} className={`${inputClass} py-3`} value={details} onChange={(e) => setDetails(e.target.value)} />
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
