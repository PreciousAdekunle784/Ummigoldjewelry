import Link from "next/link";
import { cx } from "@/lib/cx";
import { Words } from "../motion/words";

export function Crumbs({ items, light }: { items: [string, string?][]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb"><ol className={cx("flex flex-wrap gap-x-2 text-sm", light ? "text-ivory/75" : "text-stone")}>
      {items.map(([label, href], i) => <li key={label} className="flex gap-x-2">{i > 0 && <span aria-hidden>/</span>}{href ? <Link href={href} className={light ? "hover:text-ivory" : "hover:text-charcoal"}>{label}</Link> : <span aria-current="page" className={light ? "text-ivory" : "text-charcoal"}>{label}</span>}</li>)}
    </ol></nav>
  );
}
export function PageHead({ title, text, crumbs }: { title: string; text?: string; crumbs?: [string, string?][] }) {
  return (
    <div className="wrap pb-10 pt-8 md:pb-14 md:pt-10">
      {crumbs && <Crumbs items={crumbs} />}
      <h1 className="mt-10 text-d1 md:mt-16"><Words text={title} /></h1>
      {text && <p className="mt-6 max-w-xl text-lg text-stone" data-reveal="up">{text}</p>}
    </div>
  );
}
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;

/** A dark, full-width opening that sits under the header. */
export function PageCover({ title, text, crumbs, sample, children }: { title: string; text?: string; crumbs?: [string, string?][]; sample?: boolean; children: React.ReactNode }) {
  return (
    <section className="relative flex min-h-[34rem] overflow-hidden bg-night text-ivory md:min-h-[82svh]">
      <div data-parallax="7" className="absolute -inset-y-[9%] inset-x-0"><div data-reveal="mask" className="absolute inset-0 overflow-hidden">{children}</div></div>
      <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/15 to-night/35 md:bg-gradient-to-r md:from-night/70 md:via-night/20 md:to-transparent" />
      <div className="wrap relative flex flex-col justify-between gap-16 pb-10 pt-32 md:pb-14">
        {crumbs ? <Crumbs items={crumbs} light /> : <span />}
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <h1 className={title.length > 28 ? "max-w-[11em] text-d1" : "max-w-[9em] text-d0"}><Words text={title} /></h1>
          <div className="max-w-md md:pb-3" data-reveal="up">{text && <p className="text-lg text-ivory/85">{text}</p>}{sample && <p className="mt-3 text-xs text-ivory/50">Sample image</p>}</div>
        </div>
      </div>
    </section>
  );
}
