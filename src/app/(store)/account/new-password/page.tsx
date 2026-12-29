import type { Metadata } from "next";
import Link from "next/link";
import { NewPasswordForm } from "@/components/shop/forms";
export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };
export default function NewPasswordPage() {
  return <div className="mx-auto max-w-md px-5 pb-28 pt-16"><h1 className="mb-8 text-d2">Choose a new password</h1><NewPasswordForm /><p className="mt-6 text-[0.9375rem]"><Link href="/account" className="link">Back to your account</Link></p></div>;
}
