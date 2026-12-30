import type { Metadata } from "next";
import Link from "next/link";
import { SOCIALS, whatsappUrl } from "@/components/shop/footer";
import { ContactForm } from "@/components/shop/forms";
import { PageHead } from "@/components/ui/page";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { title: "Contact us", description: "Ask about sizing, an order or something you have seen.", alternates: { canonical: "/contact" } };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const [{ subject }, { store, notices }] = await Promise.all([searchParams, getContent()]);
  const social = SOCIALS.filter(([k]) => store[k]);
  const rows = [
    store.email && ["Email", <a key="e" href={`mailto:${store.email}`} className="link">{store.email}</a>],
    store.phone && ["Phone", <a key="p" href={`tel:${store.phone.replace(/[^\d+]/g, "")}`} className="link">{store.phone}</a>],
    store.whatsapp && ["WhatsApp", <a key="w" href={whatsappUrl(store.whatsapp)} rel="noopener" className="link">{store.whatsapp}</a>],
    store.address && ["Visit", <span key="a" className="whitespace-pre-line">{store.address}</span>],
    store.hours && ["Hours", store.hours],
    social.length > 0 && ["Follow", <span key="s" className="flex flex-wrap gap-x-5">{social.map(([k, l]) => <a key={k} href={store[k]} rel="noopener" className="link">{l}</a>)}</span>],
  ].filter(Boolean) as [string, React.ReactNode][];
  return (
    <>
      <PageHead title="Contact us" text="Ask about sizing, an order or something you have seen. A person will read it and reply." crumbs={[["Home", "/"], ["Contact"]]} />
      <div className="wrap grid gap-x-20 gap-y-14 pb-[clamp(8rem,14vw,13rem)] lg:grid-cols-[1.5fr_1fr]">
        <ContactForm subject={typeof subject === "string" ? subject.slice(0, 120) : undefined} />
        <div>
          {rows.length > 0 && <dl className="mb-12 space-y-5">{rows.map(([k, v]) => <div key={k}><dt className="text-sm text-stone">{k}</dt><dd className="display mt-1 text-d3">{v}</dd></div>)}</dl>}
          <div className="mb-5 border-l-2 border-champagne bg-linen p-7"><h2 className="text-d4">Something arrived faulty?</h2><p className="mt-3">{notices.faulty}</p><p className="mt-3 text-stone">Put your order number in the subject and describe the fault in your message.</p></div>
          <div className="bg-linen p-7"><h2 className="text-d4">You might find it here first</h2><ul className="mt-4 space-y-1">{[["Track an order", "/track"], ["Sizing and care questions", "/faq#pieces"], ["Shipping and delivery", "/policies/shipping"], ["Returns and refunds", "/policies/returns"]].map(([l, h]) => <li key={h}><Link href={h} className="inline-block py-1.5 underline decoration-champagne underline-offset-4 hover:decoration-charcoal">{l}</Link></li>)}</ul></div>
        </div>
      </div>
    </>
  );
}
