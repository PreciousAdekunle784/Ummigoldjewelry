import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { claimCart } from "@/lib/cart";
import { env, isPreview } from "@/lib/env";
import { sessionClient } from "@/lib/supabase/server";
/** Where links in confirmation and password emails land. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next") === "/account/new-password" ? "/account/new-password" : "/account";
  if (code && !isPreview) {
    const { data, error } = await (await sessionClient()).auth.exchangeCodeForSession(code);
    if (!error) { await claimCart(data.user.id); return NextResponse.redirect(new URL(next, env.siteUrl)); }
  }
  return NextResponse.redirect(new URL("/account/login?problem=link", env.siteUrl));
}
