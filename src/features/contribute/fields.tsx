import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const inputClass =
  "w-full rounded-md border border-line-strong bg-surface-2 px-4 text-md text-fg transition-colors duration-150 placeholder:text-fg-subtle hover:border-fg-subtle focus-visible:border-brand-500 aria-invalid:border-danger";

/** Label, control, hint and error, wired with ids for screen readers. */
export function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string | false; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-fg">{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="text-xs text-fg-subtle">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}

/** Ids for aria-describedby, matching Field's hint and error. */
export const describedBy = (id: string, hint?: string, error?: string | false) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

/** Checkbox or radio styled as a selectable chip (44 px tall). */
export function Chip({ children, className, ...props }: ComponentProps<"input"> & { children: ReactNode }) {
  return (
    <label className={cn("relative flex min-h-11 cursor-pointer items-center rounded-md border border-line bg-surface px-3.5 text-sm text-fg-muted transition-colors duration-150 hover:border-line-strong has-checked:border-brand-500 has-checked:bg-surface-2 has-checked:text-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus", className)}>
      <input className="absolute inset-0 cursor-pointer opacity-0" {...props} />
      {children}
    </label>
  );
}

export function ChipGroup({ legend, error, children }: { legend: string; error?: string | false; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium text-fg">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </fieldset>
  );
}

/** Hidden field bots fill and people don't: a filled value means the submission is dropped. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden className="sr-only">
      <input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
