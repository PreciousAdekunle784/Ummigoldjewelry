"use client";
import { useRef } from "react";
import { cx } from "@/lib/cx";

/** Pictures stacked in one place. The current one opens as a circle over the one before it. */
export function Layers({ at, children, className }: { at: number; children: React.ReactNode[]; className?: string }) {
  const seen = useRef({ now: at, last: -1 });
  if (seen.current.now !== at) seen.current = { now: at, last: seen.current.now };
  const { last } = seen.current;
  return <>{children.map((c, i) => <div key={i} className={cx("layer", className)} data-state={i === at ? "now" : i === last ? "last" : undefined}>{c}</div>)}</>;
}
