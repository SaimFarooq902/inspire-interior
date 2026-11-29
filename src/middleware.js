export function middleware(req) {
  const authed = req.cookies.get("inspire_admin")?.value === "1";
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !authed) {
    return Response.redirect(new URL("/admin/login", req.url));
  }
  if (pathname === "/admin/login" && authed) {
    return Response.redirect(new URL("/admin", req.url));
  }
}
export const config = { matcher: ["/admin/:path*"] };
