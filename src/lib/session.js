import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "inspire_sid";

export async function getSessionId() {
  const store = cookies();
  let sid = store.get(SESSION_COOKIE)?.value;
  if (!sid) {
    sid = "s_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { store.set(SESSION_COOKIE, sid, { path: "/", maxAge: 31536000, sameSite: "lax" }); } catch { }
  }
  return sid;
}
