import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/shop/forms";
export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; problem?: string }> }) {
  const { next, problem } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-16"><h1 className="text-d2">Sign in</h1>
      <p className="mb-8 mt-3 text-stone">See your orders, and check out faster next time.</p>
      {problem && <p role="alert" className="mb-6 bg-linen p-4 text-sm">That link has expired or was already used. Sign in, or request a new one.</p>}
      <SignInForm next={next} />
      <p className="mt-6 flex justify-between text-[0.9375rem]"><Link href="/account/register" className="link">Create an account</Link><Link href="/account/reset" className="link">Forgot password?</Link></p></div>
  );
}
