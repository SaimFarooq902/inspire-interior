import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getAdminUser, requireAdmin } from "@/lib/adminAuth";
import { isStrongAdminPassword } from "@/lib/adminPassword";

export async function GET(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const staff = await prisma.adminUser.findMany({
    where: { role: "staff" },
    orderBy: { createdAt: "desc" },
    select: { id: true, username: true, role: true, createdAt: true },
  });
  return NextResponse.json({ staff });
}

export async function POST(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const actor = await getAdminUser(req);
  const body = await req.json();
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
    return NextResponse.json({ error: "Username must be 3–32 letters, numbers, dots, underscores or hyphens" }, { status: 400 });
  }
  if (!isStrongAdminPassword(password)) {
    return NextResponse.json({ error: "Use 12+ characters with uppercase and lowercase letters, a number, and a symbol" }, { status: 400 });
  }

  try {
    const staff = await prisma.adminUser.create({
      data: { username, password: await bcrypt.hash(password, 12), role: "staff", mustChangePassword: true },
      select: { id: true, username: true, role: true, createdAt: true },
    });
    await prisma.auditLog.create({ data: { actor: actor.username, action: "staff_user_created", detail: `username=${username}` } });
    return NextResponse.json({ staff }, { status: 201 });
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "That username is already in use" }, { status: 409 });
    }
    throw error;
  }
}

export async function DELETE(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const actor = await getAdminUser(req);
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: "Valid staff ID required" }, { status: 400 });
  }
  if (id === actor.id) {
    return NextResponse.json({ error: "You cannot remove your own account" }, { status: 400 });
  }
  const staff = await prisma.adminUser.findFirst({ where: { id, role: "staff" }, select: { id: true, username: true } });
  if (!staff) return NextResponse.json({ error: "Staff account not found" }, { status: 404 });

  await prisma.adminUser.delete({ where: { id } });
  await prisma.auditLog.create({ data: { actor: actor.username, action: "staff_user_removed", detail: `username=${staff.username}` } });
  return NextResponse.json({ ok: true });
}
