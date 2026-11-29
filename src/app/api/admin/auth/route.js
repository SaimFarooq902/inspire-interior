import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req) {
  const { username, password } = await req.json();
  const user = await prisma.adminUser.findUnique({ where: { username: (username || "").trim() } });
  // Supports both bcrypt hashes and legacy plaintext (migrated on first login)
  let ok = false;
  if (user) {
    ok = user.password.startsWith("$2") ? await bcrypt.compare(password || "", user.password) : user.password === password;
    if (ok && !user.password.startsWith("$2")) {
      await prisma.adminUser.update({ where: { id: user.id }, data: { password: await bcrypt.hash(password, 10) } });
    }
  }
  if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("inspire_admin", "1", { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 12, path: "/" });
  await prisma.auditLog.create({ data: { actor: username, action: "admin_login", detail: "" } });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("inspire_admin", "", { maxAge: 0, path: "/" });
  return res;
}
