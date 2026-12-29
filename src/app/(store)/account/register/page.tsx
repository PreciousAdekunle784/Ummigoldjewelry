import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/shop/forms";
export const metadata: Metadata = { title: "Create an account", robots: { index: false } };
export default function RegisterPage() {
  return <div className="mx-auto max-w-md px-5 pb-28 pt-16"><h1 className="mb-8 text-d2">Create an account</h1><RegisterForm /><p className="mt-6 text-[0.9375rem]">Already have one? <Link href="/account/login" className="link">Sign in</Link></p></div>;
}
