"use client";
import { useActionState, useState, useTransition } from "react";
import { deleteRecord, saveContent, saveCustomer, savePage, saveRecord, setPayment, updateOrder, type AdminState } from "@/lib/actions/admin";
import { resources } from "@/lib/admin-resources";
import { cx } from "@/lib/cx";
import type { Tables } from "@/lib/database.types";
import { toMajor } from "@/lib/money";
import type { ContentKey, Field } from "@/lib/site-content";
import { Input, KeepForm, Notice, Submit } from "../ui/form";
import { ImageField } from "./image-field";
import { Panel } from "./ui";

type Order = Tables<"orders">;
export function OrderForm({ order: o, canEmail }: { order: Order; canEmail: boolean }) {
  const [s, action, pending] = useActionState(updateOrder, null);
  const [status, setStatus] = useState(o.status);
  const sent = ["shipped", "delivered"].includes(o.status);
  return (
    <KeepForm action={action} pending={pending} className="space-y-4" onSubmit={(e) => { if (status === "cancelled" && o.status !== "cancelled" && !confirm(o.payment_status === "paid" ? "This order has been paid for, and your policy is that paid orders are not cancelled. Only go on if you cannot fulfil it. Its items return to stock, you will need to refund the customer yourself, and this cannot be undone." : "Cancel this order and return its items to stock? This cannot be undone.")) e.preventDefault(); }}>
      <input type="hidden" name="id" value={o.id} />
      <Input as="select" label="Order status" name="status" value={status} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatus(e.target.value)}>
        {[["received", "Received"], ["processing", "Preparing"], ["shipped", "Sent"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]].filter(([v]) => (o.status === "cancelled" ? v === "cancelled" : v !== "cancelled" || !sent)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </Input>
      <div className="grid gap-4 sm:grid-cols-2"><Input label="Carrier" name="carrier" defaultValue={o.carrier} /><Input label="Tracking number" name="tracking_number" defaultValue={o.tracking_number} /></div>
      <Input label="Tracking link" name="tracking_url" defaultValue={o.tracking_url} placeholder="https://" />
      <Input label="Private note" name="admin_note" as="textarea" defaultValue={o.admin_note} hint="Only you can see this" />
      {status === "shipped" && o.status !== "shipped" && (canEmail ? <label className="flex items-center gap-3"><input type="checkbox" name="notify" defaultChecked className="size-4 accent-charcoal" />Email the customer that it has been sent</label> : <p className="text-sm text-stone">Email is not connected, so the customer will not be told automatically.</p>)}
      <Notice state={s} /><Submit className="btn btn-sm" pending="Saving…">Save changes</Submit>
    </KeepForm>
  );
}
export function PaymentForm({ order: o }: { order: Order }) {
  const [s, action, pending] = useActionState(setPayment, null);
  return (
    <KeepForm action={action} pending={pending} className="mt-4 space-y-3" onSubmit={(e) => { if (!confirm(o.payment_status === "unpaid" ? `Record that you have received payment for ${o.number}?` : `Mark ${o.number} as refunded? Send the money back separately; this only records it.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value={o.payment_status === "unpaid" ? "paid" : "refunded"} />
      {o.payment_status === "unpaid" && o.status !== "cancelled" && <><Input label="Payment reference" name="reference" optional /><Submit className="btn btn-sm">Record payment</Submit></>}
      {o.payment_status === "paid" && <Submit className="btn btn-line btn-sm">Mark as refunded</Submit>}<Notice state={s} />
    </KeepForm>
  );
}
export function CustomerForm({ id, name, phone, note }: { id: string; name: string; phone: string; note: string }) {
  const [s, action, pending] = useActionState(saveCustomer, null);
  return <KeepForm action={action} pending={pending} className="space-y-4"><input type="hidden" name="id" value={id} /><Input label="Name" name="full_name" defaultValue={name} /><Input label="Phone" name="phone" defaultValue={phone} /><Input label="Private note" name="note" as="textarea" defaultValue={note} hint="Only you can see this" /><Notice state={s} /><Submit className="btn btn-sm">Save customer</Submit></KeepForm>;
}
export function PageForm({ page }: { page: Tables<"pages"> }) {
  const [s, action, pending] = useActionState(savePage, null);
  return <KeepForm action={action} pending={pending} className="space-y-5"><input type="hidden" name="slug" value={page.slug} /><Input label="Title" name="title" defaultValue={page.title} /><Input label="Introduction" name="intro" defaultValue={page.intro} /><Input label="Text" name="body" as="textarea" rows={24} defaultValue={page.body} hint="Start a line with ## for a heading, or - for a list. Make a link like [contact us](/contact)." /><Notice state={s} /><Submit className="btn btn-sm">Save and mark as reviewed</Submit></KeepForm>;
}

export type Choices = Record<string, [string, string][]>;
export function RecordForm({ resource, record, currency, choices, next }: { resource: string; record: Record<string, unknown> | null; currency: string; choices: Choices; next: number }) {
  const [s, action, pending] = useActionState(saveRecord, null);
  const r = resources[resource];
  const [deleting, start] = useTransition(), [problem, setProblem] = useState<AdminState>(null);
  const [refs, setRefs] = useState<Record<string, string>>(() => Object.fromEntries(r.fields.filter((f) => f.type === "reference").map((f) => [f.name, String(record?.[f.name] ?? "")])));
  const valueOf = (f: (typeof r.fields)[number]) => {
    const v = record ? record[f.name] : f.name === "position" ? next : f.initial;
    if (v == null) return "";
    if (f.type === "money" || (r.table === "discounts" && f.name === "value" && record?.type === "fixed")) return String(toMajor(Number(v), currency));
    if (f.type === "datetime") return String(v).slice(0, 16);
    if (f.type === "countries") return (v as string[]).join(", ");
    return String(v);
  };
  return (
    <KeepForm action={action} pending={pending} className="max-w-2xl space-y-5"><input type="hidden" name="_resource" value={resource} /><input type="hidden" name="_id" value={record ? String(record.id) : "new"} />
      <Panel><div className="space-y-5">{r.fields.map((f) => {
        const error = s?.errors?.[f.name];
        if (f.unless && refs[f.unless]) return null;
        if (f.type === "reference") return <Input key={f.name} as="select" label={f.label} name={f.name} hint={f.hint} error={error} value={refs[f.name]} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRefs({ ...refs, [f.name]: e.target.value })}><option value="">{f.none}</option>{choices[f.name]?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Input>;
        if (f.type === "multi") { const on = (record?.[f.name] as string[] | undefined) ?? []; return <fieldset key={f.name}><legend className="text-sm font-medium">{f.label}</legend>{f.hint && <p className="mt-1 text-sm text-stone">{f.hint}</p>}<ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">{choices[f.name]?.map(([v, l]) => <li key={v}><label className="flex cursor-pointer items-center gap-3"><input type="checkbox" name={f.name} value={v} defaultChecked={on.includes(v)} className="size-4 accent-charcoal" />{l}</label></li>)}</ul></fieldset>; }
        if (f.type === "toggle") return <label key={f.name} className="flex cursor-pointer items-start gap-3"><input type="checkbox" name={f.name} defaultChecked={Boolean(record ? record[f.name] : f.initial)} className="mt-1 size-4 accent-charcoal" /><span>{f.label}{f.hint && <span className="block text-sm text-stone">{f.hint}</span>}</span></label>;
        if (f.type === "image") return <ImageField key={f.name} name={f.name} label={f.label} hint={f.hint} value={valueOf(f)} folder={resource} />;
        const common = { label: f.type === "money" ? `${f.label} (${currency})` : f.label, name: f.name, hint: f.hint, error, defaultValue: valueOf(f), optional: f.nullable && f.type !== "select" };
        if (f.type === "select") return <Input key={f.name} as="select" {...common} disabled={f.locked && !!record}>{f.locked && record && !f.options!.some(([v]) => v === record[f.name]) && <option value={valueOf(f)}>Gold purity</option>}{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Input>;
        if (f.type === "textarea") return <Input key={f.name} as="textarea" {...common} />;
        return <Input key={f.name} {...common} type={f.type === "datetime" ? "datetime-local" : "text"} inputMode={f.type === "money" ? "decimal" : f.type === "number" ? "decimal" : undefined} />;
      })}</div></Panel>
      <Notice state={s ?? problem} />
      <div className="flex items-center gap-6"><Submit className="btn btn-sm" pending="Saving…">Save {r.one}</Submit>{record && <button type="button" disabled={deleting} className="text-sm text-alert underline underline-offset-4" onClick={() => { if (confirm(`Delete “${String(record[r.name])}”? This cannot be undone.`)) start(async () => setProblem((await deleteRecord(resource, String(record.id))) ?? null)); }}>Delete</button>}</div>
    </KeepForm>
  );
}

type Value = Record<string, unknown>;
const empty = (fields: Field[]): Value => Object.fromEntries(fields.map((f) => [f.name, f.type === "toggle" ? false : f.type === "list" ? [] : ""]));
function Fields({ fields, value, onChange, path }: { fields: Field[]; value: Value; onChange: (v: Value) => void; path: string }) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-5">{fields.map((f) => {
      const name = `${path}-${f.name}`, v = value[f.name];
      if (f.type === "toggle") return <label key={name} className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-4 accent-charcoal" checked={!!v} onChange={(e) => set(f.name, e.target.checked)} />{f.label}</label>;
      if (f.type === "image") return <ImageField key={name} label={f.label} hint={f.hint} value={String(v ?? "")} onChange={(p) => set(f.name, p)} />;
      if (f.type === "list") {
        const list = ((v as Value[]) ?? []);
        const move = (i: number, by: number) => { const l = [...list]; const [x] = l.splice(i, 1); l.splice(i + by, 0, x); set(f.name, l); };
        return <fieldset key={name}><legend className="text-sm font-medium">{f.label}</legend>{f.hint && <p className="mt-1 text-sm text-stone">{f.hint}</p>}
          <ul className="mt-3 space-y-3">{list.map((item, i) => <li key={`${i}-${list.length}-${String(item.image ?? "")}`} className="border border-beige p-4"><Fields fields={f.fields} value={item} path={`${name}-${i}`} onChange={(n) => set(f.name, list.map((x, k) => (k === i ? n : x)))} />
            <div className="mt-4 flex gap-4 text-sm"><button type="button" className="underline underline-offset-4 disabled:opacity-40" disabled={!i} onClick={() => move(i, -1)}>Move up</button><button type="button" className="underline underline-offset-4 disabled:opacity-40" disabled={i === list.length - 1} onClick={() => move(i, 1)}>Move down</button><button type="button" className="text-alert underline underline-offset-4" onClick={() => set(f.name, list.filter((_, k) => k !== i))}>Remove</button></div></li>)}</ul>
          <button type="button" className="btn btn-line btn-sm mt-3" onClick={() => set(f.name, [...list, empty(f.fields)])}>Add {f.item}</button></fieldset>;
      }
      if (f.type === "file") return <ImageField key={name} pdf label={f.label} hint={f.hint} value={String(v ?? "")} onChange={(p) => set(f.name, p)} />;
      const common = { label: f.label, name, hint: f.hint, value: String(v ?? ""), onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(f.name, e.target.value) };
      if (f.type === "select") return <Input key={name} as="select" {...common}>{f.options.map(([o, l]) => <option key={o} value={o}>{l}</option>)}</Input>;
      return <Input key={name} as={f.type === "textarea" ? "textarea" : "input"} {...common} />;
    })}</div>
  );
}
export function ContentForm({ section, fields, initial }: { section: ContentKey; fields: Field[]; initial: Value }) {
  const [value, setValue] = useState(initial), [state, setState] = useState<AdminState>(null), [saving, start] = useTransition();
  return (
    <form className="max-w-2xl" onSubmit={(e) => { e.preventDefault(); start(async () => setState(await saveContent(section, value).catch(() => ({ message: "Not saved. Check your connection and try again." })))); }}>
      <Panel><Fields fields={fields} value={value} path={section} onChange={(v) => { setValue(v); setState(null); }} /></Panel>
      <div className="sticky bottom-0 mt-4 flex items-center gap-5 bg-ivory py-4"><button className="btn btn-sm" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button><p role="status" className={cx("text-sm", state?.ok ? "text-sage" : "text-alert")}>{state?.message}</p></div>
    </form>
  );
}
