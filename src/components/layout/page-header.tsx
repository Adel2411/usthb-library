import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { ButtonLink, ExternalButton } from "@/components/ui/button";

export type Crumb = { label: string; href?: string };

/**
 * Mass-style page bar: location on the left ("Accueil", "Informatique / ACAD / L2"),
 * "Ajouter une ressource" on the right — on every page — then an optional page heading.
 */
export function PageHeader({ crumbs, breadcrumbLabel, action, title, children }: {
  /** Path to the current page; the last item is the current page. */
  crumbs: Crumb[];
  breadcrumbLabel: string;
  /** `external`: the prefilled Google Form (opens in a new tab). */
  action: { href: string; label: string; external?: boolean };
  /** Page heading (h1). Omit when the page renders its own h1 (home hero). */
  title?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-6">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <nav aria-label={breadcrumbLabel} className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1.5 text-lg text-fg-muted">
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1;
              const parent = i === crumbs.length - 2;
              // Phones: only the parent, as a back link (the page h1 already names the current page).
              // A single crumb (top-level page) stays visible everywhere.
              const phone = crumbs.length === 1 ? "" : parent ? "" : "max-md:hidden";
              return (
                <li key={`${c.label}-${i}`} className={`flex min-w-0 items-center gap-1.5 ${phone}`}>
                  {i > 0 && <span aria-hidden className={`text-fg-subtle ${parent ? "max-md:hidden" : ""}`}>/</span>}
                  {c.href && !last ? (
                    <Link href={c.href} className="flex min-w-0 items-center gap-1 hover:text-fg">
                      {parent && <ChevronLeft aria-hidden className="size-5 shrink-0 md:hidden rtl:-scale-x-100" strokeWidth={1.75} />}
                      <span className="truncate">{c.label}</span>
                    </Link>
                  ) : (
                    <span aria-current={last ? "page" : undefined} className={`truncate ${last ? "text-fg" : ""}`}>{c.label}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
        {action.external ? (
          <ExternalButton href={action.href} size="sm" className="shrink-0">{action.label}</ExternalButton>
        ) : (
          <ButtonLink href={action.href} size="sm" className="shrink-0">{action.label}</ButtonLink>
        )}
      </div>
      {(title || children) && (
        <div className="flex flex-col gap-2">
          {title && <h1 className="text-2xl font-normal text-fg lg:text-3xl">{title}</h1>}
          {children}
        </div>
      )}
    </header>
  );
}
