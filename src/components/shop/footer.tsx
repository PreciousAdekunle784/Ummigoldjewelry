import Link from "next/link";
import type { Collection } from "@/lib/catalog";
import type { SiteContent } from "@/lib/site-content";
import { Arc } from "../motion/words";
import { MakersMark } from "../ui/brand";
import { Icon } from "../ui/icons";

export const SOCIALS = [["instagram", "Instagram"], ["tiktok", "TikTok"], ["facebook", "Facebook"], ["pinterest", "Pinterest"]] as const;
export const whatsappUrl = (n: string) => `https://wa.me/${n.replace(/\D/g, "")}`;

export function Footer({ collections, store }: { collections: Collection[]; store: SiteContent["store"] }) {
  const columns = [
    ["Shop", [["Shop everything", "/shop"], ...collections.filter((c) => c.kind === "category" && !c.parent_id).map((c) => [c.name, `/collections/${c.slug}`]), ["New arrivals", "/shop?sort=newest"]]],
    ["Customer care", [["Contact us", "/contact"], ["Track an order", "/track"], ["Report a faulty item", "/contact?subject=Faulty%20item"], ["Questions and answers", "/faq"], ["Your account", "/account"], ["Wishlist", "/wishlist"]]],
    ["UMMIGOLD", [["About us", "/about"], ["Blog", "/blog"], ["Collections", "/collections"]]],
    ["Policies", [["Shipping and delivery", "/policies/shipping"], ["Returns and refunds", "/policies/returns"], ["Privacy", "/policies/privacy"], ["Terms", "/policies/terms"]]],
  ] as const;
  const social = SOCIALS.filter(([k]) => store[k]);
  return (
    <footer className="relative overflow-x-clip bg-night text-ivory">
      <Arc className="arc-end" />
      <div className="wrap pb-8 pt-16 md:pt-24">
        <div className="grid gap-x-8 gap-y-14 lg:grid-cols-[1.3fr_2.7fr]">
          <div>
            <MakersMark className="size-12 text-champagne" />
            <p className="display mt-6 max-w-[16rem] text-d3">Gold worth handing down</p>
            {(store.email || store.phone || store.whatsapp || store.address) && (
              <address className="mt-7 space-y-1.5 text-[0.9375rem] not-italic text-ivory/75">
                {store.email && <p><a href={`mailto:${store.email}`} className="hover:text-ivory">{store.email}</a></p>}
                {store.phone && <p><a href={`tel:${store.phone.replace(/[^\d+]/g, "")}`} className="hover:text-ivory">{store.phone}</a></p>}
                {store.whatsapp && <p><a href={whatsappUrl(store.whatsapp)} className="hover:text-ivory" rel="noopener">WhatsApp {store.whatsapp}</a></p>}
                {store.address && <p className="whitespace-pre-line">{store.address}</p>}
              </address>
            )}
            {social.length > 0 && <ul className="-ml-3 mt-6 flex">{social.map(([k, label]) => <li key={k}><a href={store[k]} aria-label={`UMMIGOLD on ${label}`} rel="noopener" className="grid size-11 place-items-center text-ivory/75 hover:text-champagne"><Icon name={k} /></a></li>)}</ul>}
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
            {columns.map(([title, links]) => (
              <div key={title}>
                <h2 className="mb-4 font-sans text-sm font-medium text-champagne">{title}</h2>
                <ul className="space-y-1">{links.map(([l, h]) => <li key={h}><Link href={h} className="inline-block py-1 text-[0.9375rem] text-ivory/75 transition-colors hover:text-ivory">{l}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>
        <p aria-hidden data-reveal="words" className="display -mx-1 mt-20 whitespace-nowrap text-center text-[min(16.2vw,15.6rem)] leading-[0.95] text-champagne md:mt-28">{[..."UMMIGOLD"].map((c, i) => <span key={i} className="word"><span style={{ "--i": i * 1.6 } as React.CSSProperties}>{c}</span></span>)}</p>
        <div className="mt-6 flex justify-between gap-6 text-sm text-ivory/60">
          <p>© {new Date().getFullYear()} UMMIGOLD JEWELRY</p>
          <a href="#main" className="hover:text-ivory">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
