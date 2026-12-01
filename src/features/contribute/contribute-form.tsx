"use client";

import { CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { moduleContext, sameCourseModules, useCatalog } from "@/features/catalog/use-catalog";
import type { Dictionary } from "@/i18n/get-dictionary";
import { pick } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";
import { CONTACT } from "@/lib/contact";
import type { Catalog } from "@/lib/content/catalog";
import { resourceTypes, type ResourceType } from "@/lib/content/schemas";
import { normalizeDriveUrl } from "@/lib/drive";
import { sendForm } from "@/lib/forms";
import { Chip, ChipGroup, describedBy, Field, Honeypot, inputClass } from "./fields";

type Strings = Dictionary["contribute"]["form"];
type Scope = "module" | "collection";
type Location = { scope: Scope; track: string; year: string; semester: string; module: string };

const OTHER = "__other";
const empty: Location = { scope: "module", track: "", year: "", semester: "", module: "" };

/** Where the form starts: ?module=acad-thl (its first track slot) or ?track=licence-acad&year=l2. */
function initialLocation(catalog: Catalog, params: URLSearchParams): Location {
  const moduleId = params.get("module");
  if (moduleId)
    for (const t of catalog.tracks)
      for (const y of t.y)
        for (const s of y.s) if (s.m.includes(moduleId)) return { scope: "module", track: t.id, year: y.id, semester: s.id, module: moduleId };
  const track = catalog.tracks.find((t) => t.id === params.get("track"));
  if (track) {
    const year = track.y.find((y) => y.id === params.get("year"))?.id ?? "";
    return { ...empty, scope: "collection", track: track.id, year };
  }
  return empty;
}

/** "2025-2026" first in autumn, newest to oldest down to 2015. */
function academicYears(now = new Date()): string[] {
  const newest = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  return Array.from({ length: newest - 2015 + 1 }, (_, i) => `${newest - i}-${newest - i + 1}`);
}

export function ContributeForm({ t }: { t: Strings }) {
  const { catalog, failed } = useCatalog();
  const params = useSearchParams();
  if (failed) return <p className="text-sm text-danger">{t.loadFailed}</p>;
  if (!catalog) return <p className="text-sm text-fg-muted" aria-live="polite">{t.loading}</p>;
  return <Form t={t} catalog={catalog} start={initialLocation(catalog, params)} />;
}

function Form({ t, catalog, start }: { t: Strings; catalog: Catalog; start: Location }) {
  const { locale, messages } = useI18n();
  const [link, setLink] = useState("");
  const [title, setTitle] = useState("");
  const [where, setWhere] = useState<Location>(start);
  const [moduleName, setModuleName] = useState("");
  const [also, setAlso] = useState<string[]>([]);
  const [types, setTypes] = useState<ResourceType[]>([]);
  const [academicYear, setAcademicYear] = useState("");
  const [languages, setLanguages] = useState<string[]>(["fr"]);
  const [contributor, setContributor] = useState("");
  const [notes, setNotes] = useState("");
  const [trap, setTrap] = useState("");
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  // Older tracks and modules stay selectable: material from earlier years is still useful.
  const tracks = [...catalog.tracks].sort((a, b) => Number(!!a.st) - Number(!!b.st));
  const track = tracks.find((tr) => tr.id === where.track);
  const year = track?.y.find((y) => y.id === where.year);
  const semester = year?.s.find((s) => s.id === where.semester);
  const modules = [...(semester?.m ?? [])].sort((a, b) => Number(!!catalog.modules[a]?.st) - Number(!!catalog.modules[b]?.st));
  const older = (m: { st?: string }) => (m.st ? ` (${t.older})` : "");
  // Same course taught in other tracks: one subject Drive can be listed on all of them.
  const sameCourse = where.scope === "module" && modules.includes(where.module) ? sameCourseModules(catalog, where.module) : [];
  const alsoChosen = also.filter((id) => sameCourse.includes(id));

  const drive = normalizeDriveUrl(link);
  const errors = {
    link: !drive && t.linkError,
    title: (title.trim().length < 3 || title.trim().length > 120) && t.nameError,
    track: !track && t.choose,
    year: where.scope === "module" && !year && t.choose,
    semester: where.scope === "module" && !semester && t.choose,
    module: where.scope === "module" && !(modules.includes(where.module) || (where.module === OTHER && moduleName.trim())) && t.moduleError,
    types: types.length === 0 && t.typesError,
    credit: CONTACT.test(contributor) && t.creditError,
  };
  const show = (e: string | false) => tried && e;
  const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  const move = (patch: Partial<Location>) => setWhere((w) => ({ ...w, ...patch }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTried(true);
    if (Object.values(errors).some(Boolean) || !drive) {
      // Focus the first invalid control (state hasn't re-rendered yet, so look it up by error key).
      const first = (Object.keys(errors) as (keyof typeof errors)[]).find((k) => errors[k]);
      document.getElementById(first === "types" ? "c-types" : `c-${first}`)?.focus();
      return;
    }
    if (trap) return setStatus("sent");
    setStatus("sending");
    const isModule = where.scope === "module";
    try {
      await sendForm("submit", {
        url: drive.url,
        title,
        types: types.join(","),
        academic_year: academicYear,
        languages: languages.join(","),
        scope: where.scope,
        module_id: isModule && where.module !== OTHER ? [where.module, ...alsoChosen].join(",") : "",
        track: where.track,
        year: where.year,
        semester: where.semester,
        module_name: isModule && where.module === OTHER ? moduleName : "",
        contributor,
        notes,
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
        <Button
          onClick={() => {
            setLink("");
            setTitle("");
            setTypes([]);
            setNotes("");
            setTried(false);
            setStatus("idle");
          }}
        >
          {t.another}
        </Button>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="relative flex flex-col gap-6 rounded-xl border border-line bg-surface p-5 shadow-inset sm:p-6">
      <h2 className="text-lg text-fg">{t.title}</h2>

      <Field id="c-link" label={t.link} hint={t.linkHint} error={show(errors.link)}>
        <input id="c-link" type="url" inputMode="url" autoComplete="off" className={`${inputClass} h-11`} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://drive.google.com/…" aria-invalid={!!show(errors.link)} aria-describedby={describedBy("c-link", t.linkHint, show(errors.link))} />
      </Field>

      <Field id="c-title" label={t.name} error={show(errors.title)}>
        <input id="c-title" maxLength={120} className={`${inputClass} h-11`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.namePlaceholder} aria-invalid={!!show(errors.title)} aria-describedby={describedBy("c-title", undefined, show(errors.title))} />
      </Field>

      <ChipGroup legend={t.where}>
        {(["module", "collection"] as const).map((scope) => (
          <Chip key={scope} type="radio" name="scope" checked={where.scope === scope} onChange={() => move({ scope })}>
            {scope === "module" ? t.scopeModule : t.scopeCollection}
          </Chip>
        ))}
      </ChipGroup>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="c-track" label={t.track} error={show(errors.track)}>
          <Select id="c-track" value={where.track} onChange={(e) => move({ track: e.target.value, year: "", semester: "", module: "" })} aria-invalid={!!show(errors.track)}>
            <option value="">{t.choose}</option>
            {tracks.map((tr) => <option key={tr.id} value={tr.id}>{`${tr.c} · ${pick(tr.n, locale)}${tr.st ? ` (${t.older})` : ""}`}</option>)}
          </Select>
        </Field>
        <Field id="c-year" label={t.year} error={show(errors.year)}>
          <Select id="c-year" value={where.year} disabled={!track} onChange={(e) => move({ year: e.target.value, semester: "", module: "" })} aria-invalid={!!show(errors.year)}>
            <option value="">{where.scope === "collection" ? t.wholeTrack : t.choose}</option>
            {track?.y.map((y) => <option key={y.id} value={y.id}>{y.id.toUpperCase()}</option>)}
          </Select>
        </Field>
        <Field id="c-semester" label={t.semester} error={show(errors.semester)}>
          <Select id="c-semester" value={where.semester} disabled={!year} onChange={(e) => move({ semester: e.target.value, module: "" })} aria-invalid={!!show(errors.semester)}>
            <option value="">{where.scope === "collection" ? t.wholeYear : t.choose}</option>
            {year?.s.map((s) => <option key={s.id} value={s.id}>{s.id.toUpperCase()}</option>)}
          </Select>
        </Field>
      </div>

      {where.scope === "module" && (
        <Field id="c-module" label={t.module} error={show(errors.module)}>
          <Select id="c-module" value={where.module} disabled={!semester} onChange={(e) => move({ module: e.target.value })} aria-invalid={!!show(errors.module)}>
            <option value="">{t.choose}</option>
            {modules.map((id) => {
              const m = catalog.modules[id];
              return m && <option key={id} value={id}>{`${m.c} · ${pick(m.n, locale)}${older(m)}`}</option>;
            })}
            <option value={OTHER}>{t.otherModule}</option>
          </Select>
          {where.module === OTHER && (
            <input aria-label={t.moduleName} placeholder={t.moduleName} maxLength={80} className={`${inputClass} mt-2 h-11`} value={moduleName} onChange={(e) => setModuleName(e.target.value)} />
          )}
        </Field>
      )}

      {sameCourse.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <ChipGroup legend={t.alsoTitle}>
            {sameCourse.map((id) => {
              const m = catalog.modules[id];
              const context = moduleContext(catalog, id);
              return m && (
                <Chip key={id} type="checkbox" checked={alsoChosen.includes(id)} onChange={() => setAlso(toggle(also, id))}>
                  {`${context || m.c}${older(m)}`}
                </Chip>
              );
            })}
          </ChipGroup>
          <p className="text-xs text-fg-subtle">{t.alsoHint}</p>
        </div>
      )}

      <ChipGroup legend={t.types} error={show(errors.types)}>
        {resourceTypes.map((type, i) => (
          <Chip key={type} id={i === 0 ? "c-types" : undefined} type="checkbox" checked={types.includes(type)} onChange={() => setTypes(toggle(types, type))}>
            {messages.resource.types[type]}
          </Chip>
        ))}
      </ChipGroup>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-ay" label={t.academicYear} hint={academicYear ? undefined : t.yearNudge}>
          <Select id="c-ay" aria-describedby={describedBy("c-ay", academicYear ? undefined : t.yearNudge)} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
            <option value="">{t.notSure}</option>
            {academicYears().map((y) => <option key={y} value={y}>{y}</option>)}
            <option value="several">{t.severalYears}</option>
          </Select>
        </Field>
        <ChipGroup legend={t.languages}>
          {([["fr", t.french], ["en", t.english]] as const).map(([code, label]) => (
            <Chip key={code} type="checkbox" checked={languages.includes(code)} onChange={() => setLanguages(toggle(languages, code))}>{label}</Chip>
          ))}
        </ChipGroup>
      </div>

      <Field id="c-credit" label={t.credit} hint={t.creditHint} error={show(errors.credit)}>
        <input id="c-credit" maxLength={60} autoComplete="nickname" className={`${inputClass} h-11`} value={contributor} onChange={(e) => setContributor(e.target.value)} aria-invalid={!!show(errors.credit)} aria-describedby={describedBy("c-credit", t.creditHint, show(errors.credit))} />
      </Field>

      <Field id="c-notes" label={t.notes} hint={t.notesHint}>
        <textarea id="c-notes" rows={3} maxLength={500} className={`${inputClass} py-3`} value={notes} onChange={(e) => setNotes(e.target.value)} aria-describedby="c-notes-hint" />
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
