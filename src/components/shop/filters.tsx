"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { cx } from "@/lib/cx";
import { formatMoney } from "@/lib/money";
import { Icon } from "../ui/icons";
import { CloseButton, Sheet } from "../ui/sheet";
import { useShop } from "./provider";

type Option = { value: string; label: string };
export type SpecFilter = { key: string; label: string; options: Option[] };
export type Group = { department?: Option; items: Option[] };
type Props = { groups: Group[]; edits: Option[]; specs: SpecFilter[]; sorts: Option[]; total: number; shown: number; more: boolean; children: React.ReactNode };

/** Filters live in the address, so results can be shared, bookmarked and reached with the back button. */
export function Listing({ groups, edits, specs, sorts, total, shown, more, children }: Props) {
  const current = useSearchParams(), path = usePathname(), router = useRouter();
  const { currency } = useShop();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  // tick boxes respond at once; the results follow when the server answers
  const [query, setQuery] = useOptimistic(current.toString());
  const params = new URLSearchParams(query);
  // specification values are the owner's own words and may contain commas, so those lists use "|"
  const by = (k: string) => (k.startsWith("s_") ? "|" : ",");
  const list = (k: string) => params.get(k)?.split(by(k)).filter(Boolean) ?? [];

  const go = (change: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    if (!("page" in change)) next.delete("page");
    for (const [k, v] of Object.entries(change)) if (v) next.set(k, v); else next.delete(k);
    start(() => { setQuery(next.toString()); router.push(next.size ? `${path}?${next}` : path, { scroll: false }); });
  };
  const toggle = (k: string, v: string) => { const l = list(k); go({ [k]: (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]).join(by(k)) || null }); };

  const labels = new Map([...groups.flatMap((g) => [...(g.department ? [g.department] : []), ...g.items]), ...edits].map((o) => [o.value, o.label]));
  const chips = [
    ...(params.get("q") ? [{ label: `“${params.get("q")}”`, clear: () => go({ q: null }) }] : []),
    ...list("type").map((v) => ({ label: labels.get(v) ?? v, clear: () => toggle("type", v) })),
    ...specs.flatMap((s) => list(`s_${s.key}`).map((v) => ({ label: s.options.find((o) => o.value === v)?.label ?? v, clear: () => toggle(`s_${s.key}`, v) }))),
    ...(params.get("min") || params.get("max") ? [{ label: params.get("max") ? `${formatMoney(Number(params.get("min") ?? 0) * 100, currency)} to ${formatMoney(Number(params.get("max")) * 100, currency)}` : `Over ${formatMoney(Number(params.get("min")) * 100, currency)}`, clear: () => go({ min: null, max: null }) }] : []),
    ...(params.get("stock") ? [{ label: "In stock", clear: () => go({ stock: null }) }] : []),
  ];
  const clearAll = () => go({ ...Object.fromEntries([...params.keys()].filter((k) => k.startsWith("s_")).map((k) => [k, null])), q: null, type: null, min: null, max: null, stock: null });

  const check = (k: string, o: Option, where: string) => (
    <li key={o.value}><label htmlFor={`${where}-${k}-${o.value}`} className="flex cursor-pointer items-center gap-3 py-1.5 text-[0.9375rem]">
      <input id={`${where}-${k}-${o.value}`} type="checkbox" className="size-4 accent-charcoal" checked={list(k).includes(o.value)} onChange={() => toggle(k, o.value)} />{o.label}
    </label></li>
  );
  const panel = (where: string) => (
    <div className="divide-y divide-beige [&>*]:py-6 [&>*:first-child]:pt-0">
      {groups.some((g) => g.department || g.items.length > 1) && (
        <fieldset><legend className="float-left mb-2.5 w-full text-sm font-medium">Type</legend>
          <ul className="clear-both space-y-2">{groups.map((g, i) => g.department
            ? <li key={g.department.value}><ul>{check("type", g.department, where)}{g.items.length > 0 && <li><ul className="ml-7">{g.items.map((o) => check("type", o, where))}</ul></li>}</ul></li>
            : <li key={i}><ul>{g.items.map((o) => check("type", o, where))}</ul></li>)}</ul></fieldset>
      )}
      {edits.length > 0 && <fieldset><legend className="float-left mb-2.5 w-full text-sm font-medium">Edit</legend><ul className="clear-both">{edits.map((o) => check("type", o, where))}</ul></fieldset>}
      <PriceFields key={`${params.get("min")}-${params.get("max")}`} min={params.get("min") ?? ""} max={params.get("max") ?? ""} onApply={(min, max) => go({ min: min || null, max: max || null })} where={where} />
      {specs.map((s) => <fieldset key={s.key}><legend className="float-left mb-2.5 w-full text-sm font-medium">{s.label}</legend><ul className="clear-both">{s.options.map((o) => check(`s_${s.key}`, o, where))}</ul></fieldset>)}
      <label htmlFor={`${where}-stock`} className="flex cursor-pointer items-center gap-3 text-[0.9375rem]"><input id={`${where}-stock`} type="checkbox" className="size-4 accent-charcoal" checked={!!params.get("stock")} onChange={() => go({ stock: params.get("stock") ? null : "1" })} />In stock only</label>
    </div>
  );

  return (
    <div className="wrap grid gap-x-12 pb-[clamp(8rem,14vw,13rem)] lg:grid-cols-[13.5rem_1fr]">
      <aside className="hidden lg:block" aria-label="Filters"><div className="no-bar sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">{panel("side")}</div></aside>
      <div>
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-beige pb-4">
          <button type="button" className="inline-flex min-h-11 items-center gap-2.5 lg:hidden" onClick={() => setOpen(true)}><Icon name="filter" />Filter{chips.length > 0 && ` (${chips.length})`}</button>
          <p role="status" className="text-sm text-stone max-lg:hidden">{total} {total === 1 ? "piece" : "pieces"}</p>
          <label className="flex items-center gap-2 text-[0.9375rem]"><span className="text-stone max-sm:sr-only">Sort by</span>
            <select className="min-h-11 bg-transparent" value={params.get("sort") ?? sorts[0].value} onChange={(e) => go({ sort: e.target.value === sorts[0].value ? null : e.target.value })}>{sorts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          </label>
        </div>
        {chips.length > 0 && (
          <div className="mb-7 flex flex-wrap items-center gap-2">
            {chips.map((c) => <button key={c.label} type="button" onClick={c.clear} className="inline-flex min-h-9 items-center gap-2 bg-linen px-3 text-sm transition-colors hover:bg-beige" aria-label={`Remove filter ${c.label}`}>{c.label}<Icon name="close" className="size-3.5" /></button>)}
            <button type="button" onClick={clearAll} className="ml-2 text-sm underline underline-offset-4">Clear all</button>
          </div>
        )}
        <div className={cx("transition-opacity duration-300", pending && "opacity-45")} aria-busy={pending}>
          {total ? children : (
            <div className="py-20 text-center"><p className="display text-d3">No pieces match that</p><p className="mt-3 text-stone">Remove a filter or widen the price range.</p>
              {chips.length > 0 && <button type="button" className="btn mt-7" onClick={clearAll}>Clear all filters</button>}</div>
          )}
        </div>
        {total > 0 && (
          <div className="mt-16 text-center">
            <p className="text-sm text-stone">Showing {shown} of {total}</p>
            {more && <button type="button" className="btn btn-line mt-5" disabled={pending} onClick={() => go({ page: String(Number(params.get("page") ?? 1) + 1) })}>{pending ? "Loading…" : "Load more"}</button>}
          </div>
        )}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} side="left" label="Filters">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-beige py-3 pl-6 pr-3"><h2 className="text-d4">Filter</h2><CloseButton onClick={() => setOpen(false)} label="Close filters" /></div>
          <div className="flex-1 overflow-y-auto p-6">{panel("sheet")}</div>
          <div className="border-t border-beige p-5"><button type="button" className="btn w-full" onClick={() => setOpen(false)}>Show {total} {total === 1 ? "piece" : "pieces"}</button></div>
        </div>
      </Sheet>
    </div>
  );
}

function PriceFields({ min, max, onApply, where }: { min: string; max: string; onApply: (min: string, max: string) => void; where: string }) {
  const [a, setA] = useState(min), [b, setB] = useState(max);
  const clean = (v: string) => v.replace(/\D/g, "").slice(0, 8);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onApply(a, b); }}>
      <p className="mb-3 text-sm font-medium">Price</p>
      <div className="flex items-center gap-2">
        <input aria-label="Lowest price" id={`${where}-min`} inputMode="numeric" placeholder="From" value={a} onChange={(e) => setA(clean(e.target.value))} className="field min-h-11 px-2.5 text-[0.9375rem]" />
        <input aria-label="Highest price" id={`${where}-max`} inputMode="numeric" placeholder="To" value={b} onChange={(e) => setB(clean(e.target.value))} className="field min-h-11 px-2.5 text-[0.9375rem]" />
      </div>
      <button className="btn btn-line btn-sm mt-2 w-full" disabled={a === min && b === max}>Apply price</button>
    </form>
  );
}
