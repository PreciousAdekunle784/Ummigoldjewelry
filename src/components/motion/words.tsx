import { Fragment } from "react";
import { cx } from "@/lib/cx";

/** A line of type whose words rise from behind an edge. It stays ordinary text for search engines and screen readers. */
export function Words({ text, className, start = 0 }: { text: string; className?: string; start?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span data-reveal="words" className={cx("block", className)}>
      {words.map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="word"><span style={{ "--i": start + i } as React.CSSProperties}>{w}</span></span></Fragment>)}
    </span>
  );
}

/** The curve of a bangle as the edge between two chapters. It sits on top of the section it belongs to and flattens on approach. */
export const Arc = ({ className }: { className?: string }) => <span aria-hidden data-arc className={cx("arc", className)} />;
