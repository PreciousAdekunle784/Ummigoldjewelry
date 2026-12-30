import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env, isPreview } from "@/lib/env";

/**
 * Keeps the sign-in session fresh and turns signed-out visitors away from private areas.
 * This is a convenience gate: every admin page and action checks again on the server,
 * and row security in the database is the final word.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (isPreview) {
    const { pathname } = request.nextUrl;
    if (pathname.startsWith("/admin") && pathname !== "/admin/login") return NextResponse.redirect(new URL("/admin/login", request.url));
    return response;
  }
  const supabase = createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const redirect = (to: string) => {
    const url = request.nextUrl.clone();
    url.pathname = to;
    url.search = `?next=${encodeURIComponent(path)}`;
    const r = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };
  if (!data.user && path.startsWith("/admin") && path !== "/admin/login") return redirect("/admin/login");
  if (!data.user && path === "/account") return redirect("/account/login");
  return response;
}

export const config = { matcher: ["/admin/:path*", "/account/:path*", "/checkout"] };
