import Link from "next/link";
import { cx } from "@/lib/cx";

export function Head({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-[2.125rem] leading-tight">{title}</h1>{text && <p className="mt-1 max-w-2xl text-stone">{text}</p>}</div>{children}</div>;
}
export const Panel = ({ title, children, className, aside }: { title?: string; children: React.ReactNode; className?: string; aside?: React.ReactNode }) => (
  <section className={cx("border border-beige bg-white p-5 md:p-6", className)}>{title && <div className="mb-4 flex items-baseline justify-between gap-4"><h2 className="font-sans text-base font-medium">{title}</h2>{aside}</div>}{children}</section>
);
const tones = { good: "bg-[#e6ecdf] text-[#3a4d2f]", wait: "bg-[#f6ebcf] text-[#6a4e14]", bad: "bg-[#f5dfda] text-[#83291b]", plain: "bg-linen text-[#4a443d]" };
export const Tag = ({ tone = "plain", children }: { tone?: keyof typeof tones; children: React.ReactNode }) => <span className={cx("inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-[0.8125rem]", tones[tone])}>{children}</span>;
export const STATUS: Record<string, [string, keyof typeof tones]> = { received: ["Received", "wait"], processing: ["Preparing", "wait"], shipped: ["Sent", "plain"], delivered: ["Delivered", "good"], cancelled: ["Cancelled", "bad"], unpaid: ["Awaiting payment", "wait"], paid: ["Paid", "good"], refunded: ["Refunded", "plain"], active: ["Live", "good"], draft: ["Draft", "wait"], archived: ["Archived", "plain"], published: ["Published", "good"], scheduled: ["Scheduled", "plain"] };
export const Status = ({ value }: { value: string }) => { const [label, tone] = STATUS[value] ?? [value, "plain"]; return <Tag tone={tone}>{label}</Tag>; };
export const Table = ({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: React.ReactNode }) => (
  <div className="overflow-x-auto border border-beige bg-white"><table className="w-full text-left text-[0.9375rem] [&_td]:border-t [&_td]:border-beige [&_td]:px-4 [&_td]:py-3 [&_th]:whitespace-nowrap [&_th]:px-4 [&_th]:py-3 [&_th]:text-sm [&_th]:font-medium [&_th]:text-stone">
    <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table>{empty && <p className="border-t border-beige p-8 text-center text-stone">{empty}</p>}</div>
);
export const date = (d: string | null, time = false) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC", ...(time && { hour: "2-digit", minute: "2-digit" }) }) : "");
export function Pager({ page, pages, query }: { page: number; pages: number; query: Record<string, string | undefined> }) {
  if (pages < 2) return null;
  const to = (p: number) => `?${new URLSearchParams({ ...(Object.fromEntries(Object.entries(query).filter(([, v]) => v)) as Record<string, string>), page: String(p) })}`;
  return <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm">{page > 1 ? <Link href={to(page - 1)} className="btn btn-line btn-sm">Previous</Link> : <span />}<span className="text-stone">Page {page} of {pages}</span>{page < pages ? <Link href={to(page + 1)} className="btn btn-line btn-sm">Next</Link> : <span />}</nav>;
}
export const Saved = ({ search }: { search: { saved?: string; deleted?: string } }) => (search.saved || search.deleted ? <p role="status" className="mb-5 bg-[#e6ecdf] px-4 py-3 text-sm text-[#3a4d2f]">{search.saved ? "Saved." : "Deleted."}</p> : null);
/** Makes user input safe inside a PostgREST or() filter. */
export const term = (q: string) => q.replace(/[%_\\*,()."']/g, " ").trim().slice(0, 80);
