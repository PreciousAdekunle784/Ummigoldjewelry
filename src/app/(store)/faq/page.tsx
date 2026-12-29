import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { JsonLd, PageHead } from "@/components/ui/page";
import { getFaqs } from "@/lib/content";
export const metadata: Metadata = { title: "Questions and answers", description: "Ordering, sizing, care, delivery and returns.", alternates: { canonical: "/faq" } };
export default async function FaqPage() {
  const faqs = await getFaqs();
  const topics = [...new Set(faqs.map((f) => f.topic))];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} />
      <PageHead title="Questions and answers" crumbs={[["Home", "/"], ["FAQ"]]} />
      <div className="wrap space-y-16 pb-24">
        {topics.map((t) => (
          <section key={t} id={t.toLowerCase().replace(/[^a-z]+/g, "-")} className="grid gap-x-16 gap-y-5 scroll-mt-28 md:grid-cols-[1fr_2fr]"><h2 className="text-d3">{t}</h2>
            <div className="border-t border-beige">{faqs.filter((f) => f.topic === t).map((f) => <details key={f.id} className="group border-b border-beige"><summary className="flex items-center justify-between gap-6 py-5 text-lg">{f.question}<Icon name="chevron" className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-180" /></summary><p className="max-w-2xl whitespace-pre-line pb-6 text-stone">{f.answer}</p></details>)}</div></section>
        ))}
        <p className="text-lg">Still have a question? <Link href="/contact" className="link">Ask us</Link></p>
      </div>
    </>
  );
}
