import Link from "next/link";

export type ProgramTrackLink = { href: string; label: string; title: string; muted?: boolean };

/** One program (Licence / Ingénieur / Master) with its tracks as chips. */
export function ProgramSection({ id, title, description, tracks }: { id: string; title: string; description?: string; tracks: ProgramTrackLink[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-20 flex-col gap-3 rounded-lg border border-line bg-surface p-4 shadow-inset">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id={`${id}-title`} className="text-base text-fg">{title}</h3>
        {description && <p className="text-xs text-fg-subtle">{description}</p>}
      </div>
      <ul className="flex flex-wrap gap-2">
        {tracks.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              title={t.title}
              className={`inline-flex h-9 items-center rounded-md border border-line px-3 font-mono text-sm transition-colors duration-150 hover:border-line-strong hover:bg-surface-2 ${t.muted ? "text-fg-subtle" : "text-fg"}`}
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
