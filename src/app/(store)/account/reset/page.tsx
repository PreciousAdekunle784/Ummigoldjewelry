import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/shop/forms";
export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };
export default function ResetPage() {
  return <div className="mx-auto max-w-md px-5 pb-28 pt-16"><h1 className="text-d2">Reset your password</h1><p className="mb-8 mt-3 text-stone">We will email you a link to choose a new one.</p><ResetForm /><p className="mt-6 text-[0.9375rem]"><Link href="/account/login" className="link">Back to sign in</Link></p></div>;
}
