import Link from "next/link";

export type Crumb = { label: string; href?: string };

export function PageHeader({ title, crumbs, breadcrumbLabel, actions, children }: {
  title: React.ReactNode;
  crumbs?: Crumb[];
  breadcrumbLabel?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label={breadcrumbLabel}>
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-fg-subtle">
            {crumbs.map((c, i) => (
              <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? <Link href={c.href} className="hover:text-fg">{c.label}</Link> : <span aria-current="page" className="text-fg-muted">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-xl text-fg">{title}</h1>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
