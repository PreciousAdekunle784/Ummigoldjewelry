"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "../ui/icons";

const GROUPS: [string, [string, string][]][] = [
  ["Sell", [["Overview", "/admin"], ["Orders", "/admin/orders"], ["Customers", "/admin/customers"], ["Messages", "/admin/messages"]]],
  ["Catalogue", [["Products", "/admin/products"], ["Categories", "/admin/manage/categories"], ["Collections", "/admin/manage/collections"], ["Specifications", "/admin/manage/specifications"], ["Gold purities", "/admin/manage/purities"], ["Discounts", "/admin/manage/discounts"], ["Delivery options", "/admin/manage/delivery"], ["Reviews", "/admin/reviews"]]],
  ["Blog", [["Articles", "/admin/blog"], ["Article categories", "/admin/manage/topics"]]],
  ["Website", [["Banners and text", "/admin/content"], ["Policies", "/admin/pages"], ["Ring sizing guide", "/admin/content/ring_guide"], ["Testimonials", "/admin/manage/testimonials"], ["FAQ", "/admin/manage/faqs"], ["Newsletter", "/admin/subscribers"]]],
];
export function AdminNav({ counts, children }: { counts: Record<string, number>; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="flex size-11 items-center justify-center lg:hidden" aria-expanded={open} aria-controls="admin-nav" aria-label="Menu" onClick={() => setOpen(!open)}><Icon name={open ? "close" : "menu"} /></button>
      <nav id="admin-nav" aria-label="Dashboard" className={cx("w-full lg:mt-9 lg:flex lg:flex-1 lg:flex-col", !open && "max-lg:hidden")}>
        {GROUPS.map(([g, links]) => (
          <div key={g} className="mb-6"><p className="mb-1.5 px-3 text-xs text-ivory/50">{g}</p>
            <ul>{links.map(([l, h]) => { const on = h === "/admin" ? path === h : path.startsWith(h) && !(h === "/admin/content" && path === "/admin/content/ring_guide"); return <li key={h}><Link href={h} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined} className={cx("flex items-center justify-between px-3 py-2 text-[0.9375rem] transition-colors", on ? "bg-ivory/12 text-ivory" : "text-ivory/75 hover:text-ivory")}>{l}{counts[h] > 0 && <span className="rounded-full bg-champagne px-1.5 text-xs font-semibold text-charcoal">{counts[h]}</span>}</Link></li>; })}</ul></div>
        ))}
        <div className="mt-auto space-y-1 border-t border-ivory/15 pt-4 text-sm">{children}</div>
      </nav>
    </>
  );
}
