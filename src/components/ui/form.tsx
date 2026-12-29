"use client";
import { createContext, startTransition, use } from "react";
import { useFormStatus } from "react-dom";
import { cx } from "@/lib/cx";

const Busy = createContext(false);
/** A form that keeps what was typed. React clears uncontrolled fields after a form action, even when saving failed. */
export function KeepForm({ action, pending, onSubmit, ...rest }: { action: (data: FormData) => void; pending: boolean } & Omit<React.FormHTMLAttributes<HTMLFormElement>, "action">) {
  return (
    <Busy value={pending}>
      <form {...rest} onSubmit={(e) => { onSubmit?.(e); if (e.defaultPrevented) return; e.preventDefault(); const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => action(data)); }} />
    </Busy>
  );
}

export function Submit({ children, pending: text = "One moment…", className = "btn", ...rest }: { children: React.ReactNode; pending?: string; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const status = useFormStatus(), busy = use(Busy), pending = status.pending || busy;
  return <button type="submit" {...rest} disabled={pending || rest.disabled} aria-busy={pending} className={className}>{pending ? text : children}</button>;
}

export function Input({ label, name, error, hint, className, as = "input", children, optional, ...rest }: {
  label: string; name: string; error?: string; hint?: string; className?: string; as?: "input" | "textarea" | "select"; children?: React.ReactNode; optional?: boolean;
} & Record<string, unknown>) {
  const Tag = as as React.ElementType;
  const id = `f-${name}`;
  const describedBy = [error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}{optional && <span className="font-normal text-stone"> (optional)</span>}</label>
      <Tag id={id} name={name} className={cx("field", as === "textarea" && "min-h-32")} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest}>{children}</Tag>
      {hint && <p id={`${id}-h`} className="mt-1.5 text-sm text-stone">{hint}</p>}
      {error && <p id={`${id}-e`} className="mt-1.5 text-sm text-alert">{error}</p>}
    </div>
  );
}
/** Hidden from people, filled in by bots. */
export const Honeypot = () => <div className="hidden" aria-hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>;
export function Notice({ state }: { state: { ok?: boolean; message?: string } | null }) {
  return <p role="status" className={cx("text-sm empty:hidden", state?.ok ? "text-sage" : "text-alert")}>{state?.message}</p>;
}
