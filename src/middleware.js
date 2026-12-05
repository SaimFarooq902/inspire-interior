import { NextResponse } from "next/server";

export function middleware(req) {
  const adminToken = req.cookies.get("inspire_admin")?.value || "";
  const authed = /^[a-f0-9]{64}$/.test(adminToken);
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !authed) {
    return Response.redirect(new URL("/admin/login", req.url));
  }
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-current-path", pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
