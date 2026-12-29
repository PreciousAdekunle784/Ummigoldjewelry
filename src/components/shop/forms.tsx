"use client";
import { useActionState } from "react";
import { register, requestReset, saveProfile, setPassword, signIn, submitReview } from "@/lib/actions/account";
import { sendMessage, trackOrder } from "@/lib/actions/forms";
import { Honeypot, Input, KeepForm, Notice, Submit } from "../ui/form";

export function ContactForm({ subject }: { subject?: string }) {
  const [s, action] = useActionState(sendMessage, null);
  if (s?.ok) return <p role="status" className="display bg-linen p-8 text-d3">{s.message}</p>;
  return (
    <form action={action} noValidate className="space-y-5">
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2"><Input label="Name" name="name" autoComplete="name" error={s?.errors?.name} defaultValue={s?.values?.name} /><Input label="Email" name="email" type="email" autoComplete="email" error={s?.errors?.email} defaultValue={s?.values?.email} /></div>
      <div className="grid gap-5 sm:grid-cols-2"><Input label="Phone" name="phone" type="tel" autoComplete="tel" optional defaultValue={s?.values?.phone} /><Input label="Subject" name="subject" optional hint="Include your order number if you have one" defaultValue={s?.values?.subject ?? subject} /></div>
      <Input label="Message" name="message" as="textarea" rows={6} error={s?.errors?.message} defaultValue={s?.values?.message} />
      <Notice state={s} /><Submit pending="Sending…" className="btn max-sm:w-full">Send message</Submit>
    </form>
  );
}
export function TrackForm() {
  const [s, action] = useActionState(trackOrder, null);
  return <form action={action} className="max-w-md space-y-5"><Input label="Order number" name="number" placeholder="UG-1001" autoComplete="off" defaultValue={s?.values?.number} /><Input label="Email used for the order" name="email" type="email" autoComplete="email" defaultValue={s?.values?.email} /><Notice state={s} /><Submit pending="Looking…" className="btn w-full">Find my order</Submit></form>;
}
export function SignInForm({ next, area }: { next?: string; area?: "admin" }) {
  const [s, action, pending] = useActionState(signIn, null);
  return <KeepForm action={action} pending={pending} noValidate className="space-y-5"><input type="hidden" name="next" value={next ?? ""} />{area && <input type="hidden" name="area" value={area} />}<Input label="Email" name="email" type="email" autoComplete="email" error={s?.errors?.email} defaultValue={s?.values?.email} /><Input label="Password" name="password" type="password" autoComplete="current-password" /><Notice state={s} /><Submit pending="Signing in…" className="btn w-full">Sign in</Submit></KeepForm>;
}
export function RegisterForm() {
  const [s, action, pending] = useActionState(register, null);
  if (s?.ok) return <Notice state={s} />;
  return <KeepForm action={action} pending={pending} noValidate className="space-y-5"><Input label="Full name" name="full_name" autoComplete="name" error={s?.errors?.full_name} defaultValue={s?.values?.full_name} /><Input label="Email" name="email" type="email" autoComplete="email" error={s?.errors?.email} defaultValue={s?.values?.email} /><Input label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters" error={s?.errors?.password} /><Notice state={s} /><Submit pending="Creating…" className="btn w-full">Create account</Submit></KeepForm>;
}
export function ResetForm() {
  const [s, action] = useActionState(requestReset, null);
  if (s?.ok) return <Notice state={s} />;
  return <form action={action} noValidate className="space-y-5"><Input label="Email" name="email" type="email" autoComplete="email" error={s?.errors?.email} /><Notice state={s} /><Submit pending="Sending…" className="btn w-full">Send reset link</Submit></form>;
}
export function NewPasswordForm() {
  const [s, action] = useActionState(setPassword, null);
  return <form action={action} noValidate className="space-y-5"><Input label="New password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters" error={s?.errors?.password} /><Notice state={s} /><Submit className="btn w-full" pending="Saving…">Save password</Submit></form>;
}
export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [s, action, pending] = useActionState(saveProfile, null);
  return <KeepForm action={action} pending={pending} className="space-y-5"><Input label="Full name" name="full_name" autoComplete="name" defaultValue={name} error={s?.errors?.full_name} /><Input label="Phone" name="phone" type="tel" autoComplete="tel" defaultValue={phone} optional /><Notice state={s} /><Submit className="btn btn-line" pending="Saving…">Save details</Submit></KeepForm>;
}
export function ReviewForm({ productId, name }: { productId: string; name: string }) {
  const [s, action, pending] = useActionState(submitReview, null);
  if (s?.ok) return <Notice state={s} />;
  return (
    <details className="mt-3"><summary className="inline-block text-sm underline underline-offset-4">Review {name}</summary>
      <KeepForm action={action} pending={pending} className="mt-4 max-w-md space-y-4"><input type="hidden" name="product_id" value={productId} />
        <fieldset><legend className="mb-1.5 text-sm font-medium">Rating</legend><div className="flex gap-4">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="flex cursor-pointer items-center gap-1.5"><input type="radio" name="rating" value={n} className="size-4 accent-charcoal" />{n}</label>)}</div></fieldset>
        <div><label htmlFor={`r-${productId}`} className="mb-1.5 block text-sm font-medium">What is it like to wear?</label><textarea id={`r-${productId}`} name="body" className="field min-h-24" maxLength={2000} /></div>
        <Notice state={s} /><Submit className="btn btn-sm">Send review</Submit></KeepForm></details>
  );
}
