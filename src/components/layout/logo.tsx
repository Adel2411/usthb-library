import Link from "next/link";
import { Wordmark } from "@/components/brand/u-mark";

/** Home link with the "[U]STHB Library" wordmark. Inline SVG + text: follows the theme, no request. */
export function Logo({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link href={href} aria-label={label} className={`inline-flex min-h-11 items-center rounded-md ${className ?? ""}`}>
      <Wordmark className="text-[1.375rem]" />
    </Link>
  );
}
