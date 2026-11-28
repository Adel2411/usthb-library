export function SemesterSection({ id, title, count, children }: { id: string; title: string; count?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4">
      <h2 id={`${id}-title`} className="flex items-baseline gap-2 text-lg text-fg">
        {title}
        {count && <span className="font-mono text-xs text-fg-subtle">{count}</span>}
      </h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">{children}</ul>
    </section>
  );
}
