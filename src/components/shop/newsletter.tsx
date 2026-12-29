"use client";
import { useActionState } from "react";
import { subscribe } from "@/lib/actions/forms";
import { Honeypot, Submit } from "../ui/form";

export function Newsletter() {
  const [state, action] = useActionState(subscribe, null);
  if (state?.ok) return <p role="status" className="display text-d3">{state.message}</p>;
  return (
    <form action={action} className="w-full max-w-xl" noValidate>
      <Honeypot />
      <label htmlFor="newsletter-email" className="mb-1.5 block text-sm font-medium">Email address</label>
      <div className="flex gap-2 max-sm:flex-col">
        <input id="newsletter-email" name="email" type="email" autoComplete="email" className="field" aria-describedby="newsletter-e" aria-invalid={state?.errors ? true : undefined} />
        <Submit className="btn shrink-0">Sign up</Submit>
      </div>
      <p id="newsletter-e" role="alert" className="mt-2 text-sm text-alert empty:hidden">{state?.errors?.email ?? state?.message}</p>
    </form>
  );
}
