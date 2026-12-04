import { Glow } from "@/components/brand/glow";

/**
 * Glass hero (one per home screen): eyebrow, headline, then the search slot; the Glow object on the end side
 * from tablet up. Sized with container units so it scales with the window. No overflow clip on the content:
 * the search dropdown must float over the sections below.
 */
export function Hero({ eyebrow, title, subtitle, children }: { eyebrow: React.ReactNode; title: React.ReactNode; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className="hero-surface glass relative isolate z-10 @container rounded-3xl">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl">
        <div className="absolute inset-y-0 end-0 hidden w-3/5 @2xl:block bg-[radial-gradient(closest-side,var(--halo),transparent)]" />
        <Glow id="hero-glow" className="absolute end-[4cqi] top-1/2 hidden w-[26cqi] max-w-80 -translate-y-1/2 @2xl:block" />
      </div>
      <div className="flex flex-col gap-4 p-5 @2xl:max-w-[60cqi] @2xl:gap-5 @2xl:p-[4cqi]">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="text-[2.25rem] leading-[1.02] text-balance text-fg @2xl:text-[clamp(2.5rem,5cqi,3.75rem)]">{title}</h1>
        {subtitle && <p className="text-base text-pretty text-fg-muted">{subtitle}</p>}
        <div className="flex w-full flex-col gap-4">{children}</div>
      </div>
    </section>
  );
}
