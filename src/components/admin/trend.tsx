"use client";
import { useState } from "react";
import { formatMoney } from "@/lib/money";

type Day = { day: string; sales: number; orders: number };
const label = (d: string, year = false) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC", ...(year && { year: "numeric" }) });

/** Long ranges are grouped by week so bars stay readable. */
export function Trend({ days, currency }: { days: Day[]; currency: string }) {
  const [at, setAt] = useState<number | null>(null);
  const size = days.length > 45 ? 7 : 1;
  const bars: (Day & { end: string })[] = [];
  for (let i = days.length; i > 0; i -= size) { const g = days.slice(Math.max(0, i - size), i); bars.unshift({ day: g[0].day, end: g[g.length - 1].day, sales: g.reduce((n, d) => n + d.sales, 0), orders: g.reduce((n, d) => n + d.orders, 0) }); }
  const peak = Math.max(...bars.map((b) => b.sales));
  const mag = 10 ** Math.floor(Math.log10(Math.max(peak, 1))), top = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= peak) ?? peak;
  const name = (b: (typeof bars)[number]) => (b.day === b.end ? label(b.day) : `${label(b.day)} to ${label(b.end)}`);
  if (!peak) return <p className="grid h-56 place-items-center text-center text-stone">No paid orders in this period yet. Sales appear here as soon as a payment is confirmed.</p>;
  const every = Math.ceil(bars.length / 6);
  return (
    <div>
      <div className="relative h-60 pl-16" onMouseLeave={() => setAt(null)}>
        {[1, 0.5, 0].map((t) => <div key={t} className="absolute left-16 right-0 border-t border-beige" style={{ top: `${(1 - t) * 100}%` }}><span className="absolute -left-16 -top-2.5 w-14 text-right text-xs text-stone tabular-nums">{formatMoney(top * t, currency)}</span></div>)}
        <div className="relative flex h-full items-stretch">
          {bars.map((b, i) => (
            <button key={b.day} type="button" className="group relative flex min-w-0 flex-1 items-end justify-center px-px" onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} aria-label={`${name(b)}: ${formatMoney(b.sales, currency)}, ${b.orders} orders`}>
              <span className="w-full max-w-6 rounded-t-[4px] bg-bronze transition-opacity" style={{ height: `${(b.sales / top) * 100}%`, opacity: at === null || at === i ? 1 : 0.45 }} />
            </button>
          ))}
          {at !== null && <div role="presentation" className="pointer-events-none absolute -top-3 z-10 whitespace-nowrap bg-charcoal px-3 py-2 text-sm text-ivory" style={{ left: `${((at + 0.5) / bars.length) * 100}%`, transform: `translateX(-${((at + 0.5) / bars.length) * 100}%)` }}><strong className="font-medium">{formatMoney(bars[at].sales, currency)}</strong><span className="block text-ivory/70">{name(bars[at])}, {bars[at].orders} {bars[at].orders === 1 ? "order" : "orders"}</span></div>}
        </div>
      </div>
      <div className="mt-2 flex pl-16 text-xs text-stone">{bars.map((b, i) => <span key={b.day} className="min-w-0 flex-1 text-center">{i % every === 0 && <span className="whitespace-nowrap">{label(b.day)}</span>}</span>)}</div>
      <details className="mt-5 text-sm"><summary className="inline-block underline underline-offset-4">Show as a table</summary><div className="mt-3 max-h-64 overflow-auto"><table className="w-full max-w-md text-left"><thead><tr><th className="py-1 font-medium">Period</th><th className="font-medium">Sales</th><th className="font-medium">Orders</th></tr></thead><tbody>{bars.map((b) => <tr key={b.day} className="border-t border-beige"><td className="py-1">{name(b)}</td><td>{formatMoney(b.sales, currency)}</td><td>{b.orders}</td></tr>)}</tbody></table></div></details>
    </div>
  );
}
