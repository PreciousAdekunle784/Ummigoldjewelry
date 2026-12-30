"use client";
import { useActionState } from "react";
import { subscribe } from "@/lib/actions/forms";
import { Honeypot, Submit } from "../ui/form";

export function Newsletter({ light }: { light?: boolean }) {
  const [state, action] = useActionState(subscribe, null);
  if (state?.ok) return <p role="status" className="display text-d3">{state.message}</p>;
  return (
    <form action={action} className="w-full" noValidate>
      <Honeypot />
      <label htmlFor="newsletter-email" className={"block text-sm " + (light ? "text-stone" : "text-ivory/70")}>Email address</label>
      <div className={"flex items-end gap-4 border-b transition-colors focus-within:border-champagne " + (light ? "border-stone" : "border-ivory/40")}>
        <input id="newsletter-email" name="email" type="email" autoComplete="email" className="display h-16 min-w-0 flex-1 bg-transparent text-d3 outline-none" aria-describedby="newsletter-e" aria-invalid={state?.errors ? true : undefined} />
        <Submit className={"mb-3 min-h-11 shrink-0 px-1 font-medium transition-colors disabled:opacity-50 " + (light ? "hover:text-bronze" : "hover:text-champagne")}>Sign up</Submit>
      </div>
      <p id="newsletter-e" role="alert" className={"mt-2 text-sm empty:hidden " + (light ? "text-alert" : "text-[#f0b7a6]")}>{state?.errors?.email ?? state?.message}</p>
    </form>
  );
}
