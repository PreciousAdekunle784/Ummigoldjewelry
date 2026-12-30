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

const NAV = [["Home", "/"], ["Shop", "/shop"], ["Collections", "/collections"], ["About us", "/about"], ["Contact", "/contact"]] as const;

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

export function Header({ collections }: { collections: Collection[] }) {
  const path = usePathname();
  const { count, setDrawer, shop } = useShop();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [panel, setPanel] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [lit, setLit] = useState(0);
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
  const groups = [["Shop by type", collections.filter((c) => c.kind === "category")], ["Edits", collections.filter((c) => c.kind === "edit")]] as const;

  return (
    <header className={cx("sticky top-0 z-40 border-b transition-[background-color,border-color,color] duration-500", over && "-mb-[calc(5.75rem+1px)]", clear ? "border-transparent text-ivory" : "border-beige bg-ivory text-charcoal")}
      onMouseLeave={() => { show(false); point(); }} onKeyDown={(e) => e.key === "Escape" && setPanel(false)}>
      <div className={cx("wrap grid grid-cols-[1fr_auto_1fr] items-center gap-4 transition-[height] duration-700 ease-out", solid ? "h-[4.25rem]" : "h-[5.75rem]")}>
        <div className="-ml-3 flex lg:hidden">
          <button type="button" className={icon} onClick={() => setMenu(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <button type="button" className={icon} onClick={() => setSearch(true)} aria-label="Search"><Icon name="search" /></button>
        </div>
        <nav aria-label="Main" className="hidden lg:block">
          <ul ref={nav} className="relative flex gap-7 xl:gap-9" onMouseLeave={() => point()}>
            {NAV.map(([label, href]) => {
              const active = href === "/" ? home : path.startsWith(href);
              const opens = href === "/collections";
              return (
                <li key={href} onMouseEnter={(e) => { show(opens); point(e.currentTarget.firstElementChild); }}>
                  <Link href={href} aria-current={active ? "page" : undefined}
                    className="block whitespace-nowrap py-3 text-[0.9375rem]">{label}</Link>
                  {opens && <button type="button" className="sr-only focus:not-sr-only" aria-expanded={panel} onClick={() => setPanel(!panel)}>{panel ? "Hide" : "Show"} collections menu</button>}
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
        <div className="wrap grid grid-cols-[1.35fr_1fr_1.5fr] gap-12 py-12">
          {groups.map(([title, list], g) => (
            <div key={title}>
              <p className="mb-5 text-sm text-stone">{title}</p>
              <ul className={g ? "space-y-1.5" : ""}>{list.map((c) => {
                const n = collections.indexOf(c);
                return <li key={c.id} onMouseEnter={() => setLit(n)} onFocus={() => setLit(n)}><Link href={`/collections/${c.slug}`} className={cx("display block transition-[translate,opacity] duration-500 ease-out hover:translate-x-3", g ? "text-d4" : "py-0.5 text-[clamp(2.5rem,3.9vw,4rem)] leading-[1.05]", panel && lit !== n && "opacity-45")}>{c.name}</Link></li>;
              })}</ul>
            </div>
          ))}
          <div className="relative min-h-[24rem] overflow-hidden bg-linen" aria-hidden>
            {panel && <Layers at={lit}>{collections.map((c) => <Photo key={c.id} path={c.image_path} alt="" sizes="38vw" />)}</Layers>}
          </div>
        </div>
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)} side="menu" label="Menu">
        <div className="flex h-full flex-col overflow-y-auto">
          <div className="flex items-center justify-between py-3 pl-6 pr-3"><span className="text-[1.2rem]"><Wordmark /></span><CloseButton onClick={() => setMenu(false)} label="Close menu" /></div>
          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-between px-6 pb-8 pt-6">
            <ul>{NAV.map(([label, href], i) => <li key={href}><Link href={href} onClick={() => setMenu(false)} aria-current={path === href ? "page" : undefined} className="display block text-[clamp(2.75rem,14.5vw,5rem)] leading-[1.08] aria-[current]:text-champagne"><span className="word"><span className={menu ? "animate-[up_0.9s_var(--ease-out)_both]" : ""} style={{ animationDelay: `${260 + i * 60}ms` }}>{label}</span></span></Link></li>)}</ul>
            <div><p className="mb-3 mt-9 text-sm text-champagne">Shop by type</p>
            <ul className="grid grid-cols-2 gap-x-4">{groups[0][1].map((c) => <li key={c.id}><Link href={`/collections/${c.slug}`} onClick={() => setMenu(false)} className="block py-2.5">{c.name}</Link></li>)}</ul>
            <ul className="mt-6 grid grid-cols-2 gap-x-4 border-t border-ivory/20 pt-4 text-ivory/80">
              {[["Your account", "/account"], ["Wishlist", "/wishlist"], ["Track an order", "/track"], ["Help and FAQ", "/faq"]].map(([l, h]) => <li key={h}><Link href={h} onClick={() => setMenu(false)} className="block py-2.5">{l}</Link></li>)}
            </ul></div>
          </nav>
        </div>
      </Sheet>
      <SearchPanel open={search} onClose={() => setSearch(false)} collections={groups[0][1]} />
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
          <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the shop" placeholder="Search rings, chains, diamonds…" className="display h-20 min-w-0 flex-1 bg-transparent text-[clamp(1.75rem,4.6vw,4.25rem)] outline-none placeholder:text-stone/45 md:h-28" />
          <CloseButton onClick={onClose} label="Close search" />
        </form>
        <div aria-live="polite" className="pt-8">
          {!found ? (
            <ul className="flex flex-wrap gap-x-8 gap-y-3">{collections.map((c) => <li key={c.id}><Link href={`/collections/${c.slug}`} onClick={onClose} className="link display text-d3">{c.name}</Link></li>)}</ul>
          ) : !found.total ? <p>No pieces match “{found.q}”. Try a type of jewellery or a metal.</p> : (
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
