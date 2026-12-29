"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Card, Collection } from "@/lib/catalog";
import { cx } from "@/lib/cx";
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

export function Header({ collections }: { collections: Collection[] }) {
  const path = usePathname();
  const { count, setDrawer, shop } = useShop();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [panel, setPanel] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const home = path === "/";

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 60);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMenu(false); setSearch(false); setPanel(false); }, [path]);

  const show = (open: boolean) => { clearTimeout(timer.current); timer.current = setTimeout(() => setPanel(open), open ? 90 : 180); };
  const icon = "relative grid size-11 place-items-center transition-colors hover:text-bronze";
  const badge = "absolute right-0.5 top-1 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-champagne px-1 text-[0.6875rem] font-semibold leading-none text-charcoal";
  const groups = [["Shop by type", collections.filter((c) => c.kind === "category")], ["Edits", collections.filter((c) => c.kind === "edit")]] as const;
  const feature = collections.find((c) => c.rule === "new" && c.image_path) ?? collections.find((c) => c.image_path);

  return (
    <header className={cx("sticky top-0 z-40 transition-[background-color,border-color] duration-500", home && "-mb-[calc(5.25rem+1px)]", !home || solid || panel ? "border-b border-beige bg-ivory" : "border-b border-transparent")}
      onMouseLeave={() => show(false)} onKeyDown={(e) => e.key === "Escape" && setPanel(false)}>
      <div className="wrap grid h-[5.25rem] grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="-ml-3 flex lg:hidden">
          <button type="button" className={icon} onClick={() => setMenu(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <button type="button" className={icon} onClick={() => setSearch(true)} aria-label="Search"><Icon name="search" /></button>
        </div>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-7 xl:gap-9">
            {NAV.map(([label, href]) => {
              const active = href === "/" ? home : path.startsWith(href);
              const opens = href === "/collections";
              return (
                <li key={href} onMouseEnter={() => show(opens)}>
                  <Link href={href} aria-current={active ? "page" : undefined}
                    className={cx("relative block whitespace-nowrap py-3 text-[0.9375rem] after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-500 after:ease-silk hover:after:scale-x-100", active || (opens && panel) ? "after:scale-x-100" : "after:scale-x-0")}>{label}</Link>
                  {opens && <button type="button" className="sr-only focus:not-sr-only" aria-expanded={panel} onClick={() => setPanel(!panel)}>{panel ? "Hide" : "Show"} collections menu</button>}
                </li>
              );
            })}
          </ul>
        </nav>
        <Link href="/" aria-label="UMMIGOLD JEWELRY, home" className="text-[1.2rem] sm:text-[1.5rem] xl:text-[1.75rem]"><Wordmark /></Link>
        <div className="-mr-3 flex justify-end">
          <button type="button" className={cx(icon, "max-lg:hidden")} onClick={() => setSearch(true)} aria-label="Search"><Icon name="search" /></button>
          <Link href="/account" className={cx(icon, "max-sm:hidden")} aria-label="Your account"><Icon name="user" /></Link>
          <Link href="/wishlist" className={cx(icon, "max-sm:hidden")} aria-label={`Wishlist, ${shop?.wishlist.length ?? 0} saved`}><Icon name="heart" />{!!shop?.wishlist.length && <span className={badge}>{shop.wishlist.length}</span>}</Link>
          <button type="button" className={icon} onClick={() => setDrawer(true)} aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}><Icon name="bag" />{count > 0 && <span className={badge}>{count}</span>}</button>
        </div>
      </div>

      <div inert={!panel} className={cx("absolute inset-x-0 top-full hidden border-b border-beige bg-ivory shadow-sheet transition-[opacity,translate,visibility] duration-500 ease-silk lg:block", panel ? "visible opacity-100" : "invisible -translate-y-2 opacity-0")} onMouseEnter={() => show(true)}>
        <div className="wrap grid grid-cols-[1fr_1fr_1.6fr] gap-12 py-12">
          {groups.map(([title, list]) => (
            <div key={title}>
              <p className="mb-5 text-sm text-stone">{title}</p>
              <ul className="space-y-2.5">{list.map((c) => <li key={c.id}><Link href={`/collections/${c.slug}`} className="display text-d4 transition-colors hover:text-bronze">{c.name}</Link></li>)}</ul>
            </div>
          ))}
          {feature && (
            <Link href={`/collections/${feature.slug}`} className="group relative block aspect-[16/9] overflow-hidden bg-linen">
              <Photo path={feature.image_path} alt="" sizes="40vw" label={false} className="transition-transform duration-[1.4s] ease-silk group-hover:scale-[1.03]" />
              <span className="display absolute bottom-5 left-6 text-d3">{feature.name}</span>
            </Link>
          )}
        </div>
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)} side="left" label="Menu">
        <div className="flex h-full flex-col overflow-y-auto">
          <div className="flex justify-end p-3"><CloseButton onClick={() => setMenu(false)} label="Close menu" /></div>
          <nav aria-label="Mobile" className="flex-1 px-7 pb-8">
            <ul>{NAV.map(([label, href]) => <li key={href}><Link href={href} onClick={() => setMenu(false)} className="display block py-2.5 text-[2.125rem] leading-tight">{label}</Link></li>)}</ul>
            <p className="mb-3 mt-9 text-sm text-stone">Shop by type</p>
            <ul className="grid grid-cols-2 gap-x-4">{groups[0][1].map((c) => <li key={c.id}><Link href={`/collections/${c.slug}`} onClick={() => setMenu(false)} className="block py-2.5">{c.name}</Link></li>)}</ul>
            <ul className="mt-7 border-t border-beige pt-5">
              {[["Your account", "/account"], ["Wishlist", "/wishlist"], ["Track an order", "/track"], ["Help and FAQ", "/faq"]].map(([l, h]) => <li key={h}><Link href={h} onClick={() => setMenu(false)} className="block py-2.5">{l}</Link></li>)}
            </ul>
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
      <div className="wrap pb-12 pt-6">
        <form role="search" className="flex items-center gap-3 border-b border-charcoal" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { onClose(); router.push(`/shop?q=${encodeURIComponent(q.trim())}`); } }}>
          <Icon name="search" />
          <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the shop" placeholder="Search rings, chains, diamonds…" className="display h-16 min-w-0 flex-1 bg-transparent text-d3 outline-none placeholder:text-stone/60" />
          <CloseButton onClick={onClose} label="Close search" />
        </form>
        <div aria-live="polite" className="pt-8">
          {!found ? (
            <ul className="flex flex-wrap gap-x-7 gap-y-3">{collections.map((c) => <li key={c.id}><Link href={`/collections/${c.slug}`} onClick={onClose} className="link">{c.name}</Link></li>)}</ul>
          ) : !found.total ? <p>No pieces match “{found.q}”. Try a type of jewellery or a metal.</p> : (
            <>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
                {found.products.map((p) => (
                  <li key={p.id} className="relative">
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
