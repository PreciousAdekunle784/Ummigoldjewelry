"use client";
import { useState } from "react";
import { Words } from "../motion/words";
import { Icon } from "../ui/icons";

/** One voice at a time, at full size. */
export function Quotes({ quotes }: { quotes: { id: string; quote: string; author: string; detail: string }[] }) {
  const [i, setI] = useState(0);
  const q = quotes[i], turn = (d: number) => setI((i + d + quotes.length) % quotes.length);
  const b = "grid size-12 place-items-center border border-current transition-colors hover:bg-charcoal hover:text-ivory";
  return (
    <section className="section-gap bg-linen" aria-label="From the people wearing it">
      <div className="wrap grid gap-x-12 gap-y-12 md:grid-cols-[1fr_3.2fr]">
        <h2 className="text-lg text-stone">From the people wearing it</h2>
        <div>
          <figure key={q.id} aria-live="polite" className="min-h-[16rem]">
            <blockquote className="display text-d2"><Words text={`“${q.quote}”`} /></blockquote>
            <figcaption className="mt-8 text-lg text-stone" data-reveal="up">{q.author}{q.detail && `, ${q.detail}`}</figcaption>
          </figure>
          {quotes.length > 1 && <div className="mt-8 flex gap-2"><button type="button" className={b} onClick={() => turn(-1)} aria-label="Previous review"><Icon name="left" className="size-4" /></button><button type="button" className={b} onClick={() => turn(1)} aria-label="Next review"><Icon name="right" className="size-4" /></button></div>}
        </div>
      </div>
    </section>
  );
}
