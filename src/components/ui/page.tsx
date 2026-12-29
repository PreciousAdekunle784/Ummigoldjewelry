import Link from "next/link";
export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb"><ol className="flex flex-wrap gap-x-2 text-sm text-stone">
      {items.map(([label, href], i) => <li key={label} className="flex gap-x-2">{i > 0 && <span aria-hidden>/</span>}{href ? <Link href={href} className="hover:text-charcoal">{label}</Link> : <span aria-current="page" className="text-charcoal">{label}</span>}</li>)}
    </ol></nav>
  );
}
export function PageHead({ title, text, crumbs }: { title: string; text?: string; crumbs?: [string, string?][] }) {
  return (
    <div className="wrap pb-10 pt-8 md:pb-14 md:pt-10">
      {crumbs && <Crumbs items={crumbs} />}
      <h1 className="mt-7 text-d2">{title}</h1>
      {text && <p className="mt-4 max-w-xl text-lg text-stone">{text}</p>}
    </div>
  );
}
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
