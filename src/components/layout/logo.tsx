import Link from "next/link";
import { withBase } from "@/lib/base-path";

/** Full logo; swaps the wordmark color with the theme. Plain <img>: static SVG, no optimizer needed. */
export function Logo({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} className="inline-flex rounded-md">
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG under the base path */}
      <img src={withBase("/brand/logo-full-dark.svg")} alt="" width={154} height={29} className="h-[29px] w-auto light:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG under the base path */}
      <img src={withBase("/brand/logo-full-light.svg")} alt="" width={154} height={29} className="hidden h-[29px] w-auto light:block" />
    </Link>
  );
}
