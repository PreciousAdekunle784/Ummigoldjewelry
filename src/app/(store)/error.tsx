"use client";
import Link from "next/link";
export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap py-28 text-center"><h1 className="text-d2">This page did not load</h1><p className="mx-auto mt-4 max-w-md text-stone">Something went wrong on our side. Your cart is safe. Try again in a moment.</p><div className="mt-8 flex justify-center gap-3"><button type="button" className="btn" onClick={reset}>Try again</button><Link href="/" className="btn btn-line">Go to the homepage</Link></div></div>;
}
