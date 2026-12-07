import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createAdminSession, getAdminUser, setAdminSessionCookie } from "@/lib/adminAuth";
import { isStrongAdminPassword } from "@/lib/adminPassword";

export async function PATCH(req) {
  const admin = await getAdminUser(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (admin.mustChangePassword) {
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { mustChangePassword: false },
    });
    await prisma.auditLog.create({
      data: { actor: admin.username, action: "admin_password_change_skipped", detail: "" },
    });
  }

  return NextResponse.json({ ok: true });
}

export async function POST(req) {
  const admin = await getAdminUser(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { currentPassword, newPassword, confirmPassword } = body;
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || typeof confirmPassword !== "string") {
    return NextResponse.json({ error: "All password fields are required" }, { status: 400 });
  }
  if (!isStrongAdminPassword(newPassword)) {
    return NextResponse.json({ error: "Use 12+ characters with uppercase and lowercase letters, a number, and a symbol" }, { status: 400 });
  }
  if (newPassword !== confirmPassword) {
    return NextResponse.json({ error: "The new passwords do not match" }, { status: 400 });
  }

  const storedAdmin = await prisma.adminUser.findUnique({ where: { id: admin.id }, select: { password: true } });
  if (!storedAdmin || !(await bcrypt.compare(currentPassword, storedAdmin.password))) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 });
  }

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { password: await bcrypt.hash(newPassword, 12), mustChangePassword: false },
  });
  await prisma.adminSession.deleteMany({ where: { adminUserId: admin.id } });
  await prisma.auditLog.create({ data: { actor: admin.username, action: "admin_password_changed", detail: "" } });

  const response = NextResponse.json({ ok: true });
  setAdminSessionCookie(response, await createAdminSession(admin.id));
  return response;
}
