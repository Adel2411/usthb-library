export function SemesterSection({ id, title, count, children }: { id: string; title: string; count?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4">
      <h2 id={`${id}-title`} className="section-title flex items-baseline justify-between gap-2">
        {title}
        {count && <span className="font-sans text-sm font-normal text-fg-muted">{count}</span>}
      </h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 xl:grid-cols-4">{children}</ul>
    </section>
  );
}
