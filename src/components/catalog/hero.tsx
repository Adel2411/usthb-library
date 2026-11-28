import { HeroArt } from "./hero-art";

/** Centered hero (search first, like Trésor ESI): mark, headline, subtitle, then the search slot. */
export function Hero({ title, subtitle, children }: { title: React.ReactNode; subtitle: string; children?: React.ReactNode }) {
  return (
    // z-10 and no overflow clip: the search dropdown must float over the sections below.
    <section className="relative isolate z-10 flex min-h-[min(60dvh,34rem)] flex-col items-center justify-center gap-5 rounded-2xl border border-line bg-surface bg-[linear-gradient(160deg,rgb(255_255_255/0.07),rgb(255_255_255/0.01)_60%)] px-4 py-8 text-center shadow-inset md:px-10 md:py-12">
      <HeroArt className="h-20 w-auto md:h-24" />
      <div className="flex flex-col gap-2">
        <h1 className="text-[1.875rem] leading-tight font-normal text-balance text-fg md:text-[2.5rem]">{title}</h1>
        <p className="text-sm text-pretty text-fg-muted md:text-base">{subtitle}</p>
      </div>
      <div className="flex w-full max-w-xl flex-col gap-5 text-start">{children}</div>
    </section>
  );
}
