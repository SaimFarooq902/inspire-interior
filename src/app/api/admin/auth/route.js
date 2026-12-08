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
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid sign-in request" }, { status: 400 });
  }

  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!username || !password || username.length > 120 || password.length > 256) {
    return NextResponse.json({ error: "Enter your username and password" }, { status: 400 });
  }

  try {
    const user = await prisma.adminUser.findUnique({ where: { username } });
    let ok = false;
    if (user) {
      ok = user.password.startsWith("$2") ? await bcrypt.compare(password, user.password) : user.password === password;
      if (ok && !user.password.startsWith("$2")) {
        await prisma.adminUser.update({ where: { id: user.id }, data: { password: await bcrypt.hash(password, 12) } });
      }
    }
    if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    const token = await createAdminSession(user.id);
    const res = NextResponse.json({ ok: true, mustChangePassword: user.mustChangePassword });
    setAdminSessionCookie(res, token);
    try {
      await prisma.auditLog.create({ data: { actor: username, action: "admin_login", detail: "" } });
    } catch (error) {
      console.error("Admin sign-in audit write failed", error?.code || error?.name || "unknown error");
    }
    return res;
  } catch (error) {
    console.error("Admin sign-in failed", error?.code || error?.name || "unknown error");
    return NextResponse.json({ error: "Admin sign-in is temporarily unavailable. Please try again shortly." }, { status: 503 });
  }
}

export async function DELETE(req) {
  const res = NextResponse.json({ ok: true });
  await revokeAdminSession(req, res);
  return res;
}
