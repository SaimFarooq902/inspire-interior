import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminUser } from "@/lib/adminAuth";

export default async function AdminLayout({ children }) {
  const requestHeaders = headers();
  const pathname = requestHeaders.get("x-current-path") || "/admin";
  const admin = await getAdminUser({ headers: requestHeaders });

  if (pathname === "/admin/login") {
    if (admin) redirect(admin.mustChangePassword ? "/admin/password" : "/admin");
    return children;
  }
  if (!admin) redirect("/admin/login");
  if (admin.mustChangePassword && pathname !== "/admin/password") redirect("/admin/password");
  if (!admin.mustChangePassword && pathname === "/admin/password") redirect("/admin");
  return children;
}
