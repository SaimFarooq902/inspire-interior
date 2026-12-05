import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "inspire_customer";
const SESSION_DAYS = 30;

function getToken(req) {
  const cookie = req.headers.get("cookie") || "";
  return cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`))?.[1] || "";
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createCustomerSession(customerId) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.customerSession.create({
    data: { customerId, tokenHash: hashToken(token), expiresAt },
  });
  return token;
}

export function setCustomerSessionCookie(response, token) {
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    path: "/",
  });
}

export async function getCustomerId(req) {
  const token = getToken(req);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;

  const session = await prisma.customerSession.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { customerId: true },
  });
  return session?.customerId || null;
}

export async function clearCustomerSession(req, response) {
  const token = getToken(req);
  if (/^[a-f0-9]{64}$/.test(token)) {
    await prisma.customerSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}
