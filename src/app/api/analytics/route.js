import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionId } from "@/lib/session";

const EVENT_KINDS = new Set([
  "page_view",
  "product_view",
  "search",
  "cart_add",
  "checkout_start",
  "booking_submission",
]);

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid event payload" }, { status: 400 });
  }

  if (!EVENT_KINDS.has(body.kind)) {
    return NextResponse.json({ error: "Unsupported event type" }, { status: 400 });
  }

  const path = typeof body.path === "string" ? body.path.slice(0, 250) : "";
  const referrer = typeof body.referrer === "string" ? body.referrer : "";
  let source = "";
  try {
    source = referrer ? new URL(referrer).hostname.slice(0, 120) : "";
  } catch {
    return NextResponse.json({ error: "Invalid referrer" }, { status: 400 });
  }

  const agent = req.headers.get("user-agent") || "";
  const device = /tablet|ipad/i.test(agent) ? "tablet" : /mobile|android|iphone/i.test(agent) ? "mobile" : "desktop";
  const sessionId = await getSessionId();
  await prisma.siteEvent.create({
    data: { sessionId, kind: body.kind, path, source, device },
  });

  return NextResponse.json({ ok: true }, { status: 202 });
}
