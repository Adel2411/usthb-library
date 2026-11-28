import { HeroArt } from "./hero-art";

/** Glass hero card (Mass "Get Inspired" card): headline, subtitle, slot for search/examples, chrome art. */
export function Hero({ title, subtitle, children }: { title: React.ReactNode; subtitle: string; children?: React.ReactNode }) {
  return (
    // z-10 (no overflow clip on the card): the search dropdown must float over the sections below.
    <section className="relative isolate z-10 rounded-xl border border-line bg-surface bg-[linear-gradient(135deg,rgb(255_255_255/0.07),rgb(255_255_255/0.01)_60%)] p-6 shadow-inset md:p-8 lg:min-h-56">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-xl">
        <HeroArt className="absolute end-4 top-1/2 hidden h-52 w-auto -translate-y-1/2 md:block lg:end-8 lg:h-60" />
      </div>
      <div className="flex max-w-md flex-col gap-3">
        <h1 className="text-[1.75rem] leading-tight font-normal text-fg lg:text-[2.25rem]">{title}</h1>
        <p className="text-sm text-fg-muted">{subtitle}</p>
        {children}
      </div>
    </section>
  );
}
