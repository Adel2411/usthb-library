import { HeroArt } from "./hero-art";

/** Glass hero card (Mass "Get Inspired" card): headline, subtitle, slot for search/examples, chrome art. */
export function Hero({ title, subtitle, children }: { title: React.ReactNode; subtitle: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden rounded-xl border border-line bg-surface bg-[linear-gradient(135deg,rgb(255_255_255/0.07),rgb(255_255_255/0.01)_60%)] p-6 shadow-inset md:p-8 lg:min-h-56">
      <HeroArt className="pointer-events-none absolute end-4 top-1/2 -z-10 hidden h-52 w-auto -translate-y-1/2 md:block lg:end-8 lg:h-60" />
      <div className="flex max-w-md flex-col gap-3">
        <h1 className="text-[1.75rem] leading-tight font-normal text-fg lg:text-[2.25rem]">{title}</h1>
        <p className="text-sm text-fg-muted">{subtitle}</p>
        {children}
      </div>
    </section>
  );
}
