import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "inspire_admin";
const SESSION_HOURS = 12;

function getToken(req) {
  const cookie = req.headers.get("cookie") || "";
  return cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`))?.[1] || "";
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAdminSession(adminUserId) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  await prisma.adminSession.create({
    data: { adminUserId, tokenHash: hashToken(token), expiresAt },
  });
  return token;
}

export function setAdminSessionCookie(response, token) {
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: SESSION_HOURS * 60 * 60,
    path: "/",
  });
}

export async function getAdminUser(req) {
  const token = getToken(req);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const session = await prisma.adminSession.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { adminUser: { select: { id: true, username: true, role: true, mustChangePassword: true } } },
  });
  return session?.adminUser || null;
}

export async function revokeAdminSession(req, response) {
  const token = getToken(req);
  if (/^[a-f0-9]{64}$/.test(token)) {
    const session = await prisma.adminSession.findFirst({
      where: { tokenHash: hashToken(token) },
      select: { adminUser: { select: { username: true } } },
    });
    await prisma.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
    if (session?.adminUser) {
      await prisma.auditLog.create({
        data: { actor: session.adminUser.username, action: "admin_logout", detail: "" },
      });
    }
  }
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });
}

export async function requireAdmin(req, allowedRoles = ["super"]) {
  const user = await getAdminUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.mustChangePassword) {
    return NextResponse.json({ error: "Change your password before continuing", code: "PASSWORD_CHANGE_REQUIRED" }, { status: 403 });
  }
  if (!allowedRoles.includes(user.role)) {
    return NextResponse.json({ error: "Your staff role does not allow this action" }, { status: 403 });
  }
  return null;
}
