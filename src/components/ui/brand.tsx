import { cx } from "@/lib/cx";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cx("display inline-flex flex-col items-center leading-none", className)}>
      <span className="pl-[0.2em] tracking-[0.2em]">UMMIGOLD</span>
      <span className="mt-[0.42em] pl-[0.62em] font-sans text-[0.36em] tracking-[0.62em]">JEWELRY</span>
    </span>
  );
}

/** The maker's punch: a lozenge holding a U with a single stone set in it. */
export function MakersMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" aria-hidden>
      <path d="M32 2 62 32 32 62 2 32Z" strokeWidth="1.2" />
      <path d="M22 21v13c0 6.4 3.8 10 10 10s10-3.6 10-10V21" strokeWidth="2.6" />
      <circle cx="32" cy="31" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Fineness as a goldsmith stamps it: parts of pure gold per thousand. */
export function Fineness({ value, className }: { value: string; className?: string }) {
  if (!value) return null;
  const share = Number(value) / 10;
  return (
    <span title={share ? `${value} fineness: ${share}% pure` : undefined}
      className={cx("relative inline-flex h-[1.7em] items-center px-[0.75em] font-medium leading-none tracking-[0.06em] tabular-nums text-bronze", className)}>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 44 22" fill="none" stroke="currentColor" aria-hidden>
        <path d="M6 .6h32L43.4 6v10L38 21.4H6L.6 16V6Z" vectorEffect="non-scaling-stroke" strokeWidth="1" />
      </svg>
      {value}
    </span>
  );
}
