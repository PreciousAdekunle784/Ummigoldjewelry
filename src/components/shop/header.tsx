"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Card, Collection } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { Layers } from "../motion/layers";
import { Wordmark } from "../ui/brand";
import { Icon } from "../ui/icons";
import { CloseButton, Sheet } from "../ui/sheet";
import { Photo, Price } from "./bits";
import { useShop } from "./provider";

const NAV = [["Home", "/"], ["Shop", "/shop"], ["Collections", "/collections"], ["Blog", "/blog"], ["About us", "/about"], ["Contact", "/contact"]] as const;

export function Announcement({ messages }: { messages: { text: string; href: string }[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const list = messages.filter((m) => m.text);
  useEffect(() => {
    if (list.length < 2 || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [list.length, paused]);
  if (!list.length) return null;
  const m = list[i % list.length];
  return (
    <div className="bg-charcoal text-ivory" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <p key={i} className="wrap rise py-2.5 text-center text-[0.8125rem] leading-tight">{m.href ? <Link href={m.href} className="hover:underline">{m.text}</Link> : m.text}</p>
    </div>
  );
}

/** Pages that open on a dark, full-width picture let the header float over it. */
const floats = (path: string) => path === "/" || path === "/about";

export function Header({ collections, live }: { collections: Collection[]; live: string[] }) {
  const path = usePathname();
  const { count, setDrawer, shop } = useShop();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [panel, setPanel] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const departments = collections.filter((c) => c.kind === "category" && !c.parent_id);
  const inside = (d?: Collection) => collections.filter((c) => d && c.parent_id === d.id);
  const [dept, setDept] = useState(departments[0]);
  const [lit, setLit] = useState(departments[0]?.id); // whose picture is showing
  const pick = (d: Collection) => { setDept(d); setLit(d.id); };
  const soon = (c: Collection, dark = false) => !live.includes(c.slug) && <span className={cx("ml-3 align-middle font-sans text-xs tracking-normal", dark ? "text-champagne" : "text-bronze")}>Arriving soon</span>;
  const nav = useRef<HTMLUListElement>(null), mark = useRef<HTMLSpanElement>(null);
  const home = path === "/", over = floats(path), clear = over && !solid && !panel;
  /** Slides one underline to the item in use, so the menu has a single moving part. */
  const point = (to?: Element | null) => {
    const link = (to ?? nav.current?.querySelector('[aria-current="page"]')) as HTMLElement | null | undefined;
    if (!mark.current) return;
    mark.current.style.opacity = link ? "1" : "0";
    if (link) { mark.current.style.translate = `${link.offsetLeft}px 0`; mark.current.style.scale = `${link.offsetWidth / 100} 1`; }
  };

  useEffect(() => {
    const on = () => setSolid(window.scrollY > (over ? innerHeight * (home ? 0.8 : 0.5) : 90));
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [over, home]);
  useEffect(() => { setMenu(false); setSearch(false); setPanel(false); point(); }, [path]);
  useEffect(() => { document.fonts?.ready.then(() => point()); }, []);

  const show = (open: boolean) => { clearTimeout(timer.current); timer.current = setTimeout(() => setPanel(open), open ? 90 : 180); };
  const icon = "relative grid size-11 place-items-center transition-colors hover:text-champagne";
  const badge = "absolute right-0.5 top-1 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-champagne px-1 text-[0.6875rem] font-semibold leading-none text-charcoal";

  return (
    <header className={cx("sticky top-0 z-40 border-b transition-[background-color,border-color,color] duration-500", over && "-mb-[calc(5.75rem+1px)]", clear ? "border-transparent text-ivory" : "border-beige bg-ivory text-charcoal")}
      onMouseLeave={() => { show(false); point(); }} onKeyDown={(e) => e.key === "Escape" && setPanel(false)}>
      <div className={cx("wrap grid grid-cols-[1fr_auto_1fr] items-center gap-4 transition-[height] duration-700 ease-out", solid ? "h-[4.25rem]" : "h-[5.75rem]")}>
        <div className="-ml-3 flex lg:hidden">
          <button type="button" className={icon} onClick={() => setMenu(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <button type="button" className={icon} onClick={() => setSearch(true)} aria-label="Search"><Icon name="search" /></button>
        </div>
        <nav aria-label="Main" className="hidden lg:block">
          <ul ref={nav} className="relative flex gap-4 xl:gap-8" onMouseLeave={() => point()}>
            {NAV.map(([label, href]) => {
              const active = href === "/" ? home : path.startsWith(href);
              const opens = href === "/collections" || href === "/shop";
              return (
                <li key={href} onMouseEnter={(e) => { show(opens); point(e.currentTarget.firstElementChild); }}>
                  <Link href={href} aria-current={active ? "page" : undefined}
                    className="block whitespace-nowrap py-3 text-[0.9375rem]">{label}</Link>
                  {opens && <button type="button" className="sr-only focus:not-sr-only" aria-expanded={panel} onClick={() => setPanel(!panel)}>{panel ? "Hide" : "Show"} {label.toLowerCase()} menu</button>}
                </li>
              );
            })}
            <li aria-hidden className="pointer-events-none absolute bottom-2 left-0"><span ref={mark} className="block h-px w-[100px] origin-left bg-current opacity-0 transition-[translate,scale,opacity] duration-600 ease-out" /></li>
          </ul>
        </nav>
        <Link href="/" aria-label="UMMIGOLD JEWELRY, home" className={cx("origin-center text-[1.2rem] transition-[scale] duration-700 ease-out sm:text-[1.5rem] xl:text-[1.75rem]", solid && "scale-[0.84]")}><Wordmark /></Link>
        <div className="-mr-3 flex justify-end">
          <button type="button" className={cx(icon, "max-lg:hidden")} onClick={() => setSearch(true)} aria-label="Search"><Icon name="search" /></button>
          <Link href="/account" className={cx(icon, "max-sm:hidden")} aria-label="Your account"><Icon name="user" /></Link>
          <Link href="/wishlist" className={cx(icon, "max-sm:hidden")} aria-label={`Wishlist, ${shop?.wishlist.length ?? 0} saved`}><Icon name="heart" />{!!shop?.wishlist.length && <span className={badge}>{shop.wishlist.length}</span>}</Link>
          <button type="button" data-bag className={icon} onClick={() => setDrawer(true)} aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}><Icon name="bag" />{count > 0 && <span key={count} className={cx(badge, "animate-[bump_0.6s_var(--ease-out)]")}>{count}</span>}</button>
        </div>
      </div>

      <div inert={!panel} className={cx("absolute inset-x-0 top-full hidden border-b border-beige bg-ivory text-charcoal shadow-sheet transition-[clip-path,visibility] duration-700 ease-swing lg:block", panel ? "visible [clip-path:inset(0_0_-6rem_0)]" : "invisible [clip-path:inset(0_0_100%_0)]")} onMouseEnter={() => show(true)}>
        <div className="wrap grid grid-cols-[1.25fr_1fr_1.35fr] gap-12 py-11">
          <div className="flex flex-col justify-between gap-8">
            <ul>{departments.map((d) => (
              <li key={d.id} onMouseEnter={() => pick(d)} onFocus={() => pick(d)}><Link href={`/collections/${d.slug}`} className={cx("display block py-0.5 text-[clamp(2.75rem,4.4vw,4.75rem)] leading-[1.02] transition-[translate,opacity] duration-500 ease-out", dept?.id === d.id ? "translate-x-3" : "opacity-45")}>{d.name}{soon(d)}</Link></li>
            ))}</ul>
            <div className="border-t border-beige pt-5"><p className="mb-2.5 text-sm text-stone">Edits</p>
              <ul className="flex max-w-md flex-wrap gap-x-6 gap-y-1">{collections.filter((c) => c.kind === "edit").map((c) => <li key={c.id} onMouseEnter={() => setLit(c.id)} onFocus={() => setLit(c.id)}><Link href={`/collections/${c.slug}`} className="link inline-block py-1">{c.name}</Link></li>)}</ul></div>
          </div>
          <div key={dept?.id} className="pt-3">
            <ul className="space-y-1">{inside(dept).map((c, i) => <li key={c.id} className="rise" style={{ animationDelay: `${i * 45}ms` }} onMouseEnter={() => setLit(c.id)} onFocus={() => setLit(c.id)}><Link href={`/collections/${c.slug}`} className="display block py-1 text-d3 transition-[translate] duration-500 ease-out hover:translate-x-2">{c.name}{soon(c)}</Link></li>)}
              {dept && <li className="pt-4"><Link href={`/collections/${dept.slug}`} className="link">All {dept.name.toLowerCase()}</Link></li>}</ul>
          </div>
          <div className="relative min-h-[25rem] overflow-hidden bg-linen" aria-hidden>
            {panel && <Layers at={Math.max(0, collections.findIndex((c) => c.id === lit))}>{collections.map((c) => <Photo key={c.id} path={c.image_path} alt="" sizes="38vw" />)}</Layers>}
          </div>
        </div>
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)} side="menu" label="Menu">
        <div className="flex h-full flex-col overflow-y-auto">
          <div className="flex items-center justify-between py-3 pl-6 pr-3"><span className="text-[1.2rem]"><Wordmark /></span><CloseButton onClick={() => setMenu(false)} label="Close menu" /></div>
          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-between px-6 pb-8 pt-6">
            <ul>{NAV.map(([label, href], i) => <li key={href}><Link href={href} onClick={() => setMenu(false)} aria-current={path === href ? "page" : undefined} className="display block text-[clamp(2.5rem,12.5vw,4.5rem)] leading-[1.08] aria-[current]:text-champagne"><span className="word"><span className={menu ? "animate-[up_0.9s_var(--ease-out)_both]" : ""} style={{ animationDelay: `${260 + i * 60}ms` }}>{label}</span></span></Link></li>)}</ul>
            <div className="mt-8">{departments.map((d, i) => (
              <details key={d.id} open={i === 0} name="departments" className="group border-t border-ivory/20"><summary className="flex min-h-14 items-center justify-between gap-4"><span className="display text-d3">{d.name}{soon(d, true)}</span><Icon name="chevron" className="size-4 transition-transform duration-300 group-open:rotate-180" /></summary>
                <ul className="grid grid-cols-2 gap-x-4 pb-4 text-ivory/85">{inside(d).map((c) => <li key={c.id}><Link href={`/collections/${c.slug}`} onClick={() => setMenu(false)} className="block py-2.5">{c.name}</Link></li>)}<li><Link href={`/collections/${d.slug}`} onClick={() => setMenu(false)} className="block py-2.5 text-champagne">All {d.name.toLowerCase()}</Link></li></ul></details>
            ))}
            <ul className="grid grid-cols-2 gap-x-4 border-t border-ivory/20 pt-4 text-ivory/80">
              {[["Your account", "/account"], ["Wishlist", "/wishlist"], ["Track an order", "/track"], ["Help and FAQ", "/faq"]].map(([l, h]) => <li key={h}><Link href={h} onClick={() => setMenu(false)} className="block py-2.5">{l}</Link></li>)}
            </ul></div>
          </nav>
        </div>
      </Sheet>
      <SearchPanel open={search} onClose={() => setSearch(false)} collections={collections.filter((c) => c.kind === "category" && live.includes(c.slug))} />
    </header>
  );
}

function SearchPanel({ open, onClose, collections }: { open: boolean; onClose: () => void; collections: Collection[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; products: Card[]; total: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => {
    if (q.trim().length < 2) { setFound(null); return; }
    const stop = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/products?q=${encodeURIComponent(q)}`, { signal: stop.signal }).then((r) => r.json()).then((r) => setFound({ q, ...r })).catch(() => {});
    }, 220);
    return () => { clearTimeout(t); stop.abort(); };
  }, [q]);
  return (
    <Sheet open={open} onClose={onClose} side="top" label="Search">
      <div className="wrap min-h-[62svh] pb-14 pt-8 md:pt-14">
        <form role="search" className="flex items-center gap-3 border-b border-charcoal" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { onClose(); router.push(`/shop?q=${encodeURIComponent(q.trim())}`); } }}>
          <Icon name="search" />
          <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the shop" placeholder="Search rings, bags, watches…" className="display h-20 min-w-0 flex-1 bg-transparent text-[clamp(1.75rem,4.6vw,4.25rem)] outline-none placeholder:text-stone/45 md:h-28" />
          <CloseButton onClick={onClose} label="Close search" />
        </form>
        <div aria-live="polite" className="pt-8">
          {!found ? (
            <ul className="flex flex-wrap gap-x-8 gap-y-3">{collections.map((c) => <li key={c.id}><Link href={`/collections/${c.slug}`} onClick={onClose} className="link display text-d3">{c.name}</Link></li>)}</ul>
          ) : !found.total ? <p>Nothing matches “{found.q}”. Try a type of product or a material.</p> : (
            <>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
                {found.products.map((p, i) => (
                  <li key={p.id} className="rise relative" style={{ animationDelay: `${i * 60}ms` }}>
                    <div className="relative aspect-[4/5] bg-linen"><Photo path={p.images?.[0]?.path} alt="" sizes="(min-width: 768px) 24vw, 50vw" /></div>
                    <h3 className="mt-3 text-[1.1875rem] leading-tight"><Link href={`/products/${p.slug}`} onClick={onClose} className="after:absolute after:inset-0">{p.name}</Link></h3>
                    <Price min={p.min_price!} max={p.max_price!} className="text-sm text-stone" />
                  </li>
                ))}
              </ul>
              <p className="mt-8"><Link href={`/shop?q=${encodeURIComponent(q)}`} onClick={onClose} className="link">See all {found.total} {found.total === 1 ? "result" : "results"}</Link></p>
            </>
          )}
        </div>
      </div>
    </Sheet>
  );
}
