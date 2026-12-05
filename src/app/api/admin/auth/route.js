import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createAdminSession, getAdminUser, revokeAdminSession, setAdminSessionCookie } from "@/lib/adminAuth";

export async function GET(req) {
  const user = await getAdminUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.mustChangePassword) {
    return NextResponse.json({ error: "Change your password before continuing" }, { status: 403 });
  }
  return NextResponse.json({ user: { username: user.username, role: user.role } });
}

export async function POST(req) {
  const { username, password } = await req.json();
  const user = await prisma.adminUser.findUnique({ where: { username: (username || "").trim() } });
  let ok = false;
  if (user) {
    ok = user.password.startsWith("$2") ? await bcrypt.compare(password || "", user.password) : user.password === password;
    if (ok && !user.password.startsWith("$2")) {
      await prisma.adminUser.update({ where: { id: user.id }, data: { password: await bcrypt.hash(password, 10) } });
    }
  }
  if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const res = NextResponse.json({ ok: true, mustChangePassword: user.mustChangePassword });
  setAdminSessionCookie(res, await createAdminSession(user.id));
  await prisma.auditLog.create({ data: { actor: username, action: "admin_login", detail: "" } });
  return res;
}

export async function DELETE(req) {
  const res = NextResponse.json({ ok: true });
  await revokeAdminSession(req, res);
  return res;
}
