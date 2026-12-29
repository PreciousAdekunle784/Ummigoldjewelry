import type { Metadata } from "next";
import { date, Head, Panel } from "@/components/admin/ui";
import { handleMessage } from "@/lib/actions/admin";
import { cx } from "@/lib/cx";
import { requireAdmin } from "@/lib/guard";
export const metadata: Metadata = { title: "Messages" };
export default async function Messages() {
  const { data } = await (await requireAdmin()).from("contact_messages").select("*").order("is_handled").order("created_at", { ascending: false }).limit(200);
  return <><Head title="Messages" text="Sent through the contact page." />{!data?.length ? <Panel><p className="text-stone">No messages yet.</p></Panel> : <ul className="space-y-4">{data.map((m) => <li key={m.id}><Panel className={cx(m.is_handled && "opacity-60")}><div className="flex flex-wrap justify-between gap-4"><p><span className="font-medium">{m.name}</span>{m.subject && `, ${m.subject}`}<span className="block text-sm text-stone">{date(m.created_at, true)}{m.phone && `, ${m.phone}`}</span></p><form action={handleMessage} className="flex gap-2"><input type="hidden" name="id" value={m.id} /><a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message to UMMIGOLD"}`)}`} className="btn btn-sm">Reply to {m.email}</a><button name="handled" value={m.is_handled ? "0" : "1"} className="btn btn-line btn-sm">{m.is_handled ? "Reopen" : "Mark as done"}</button></form></div><p className="mt-4 max-w-3xl whitespace-pre-line">{m.message}</p></Panel></li>)}</ul>}</>;
}
