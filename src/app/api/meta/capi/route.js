import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Meta Conversions API — server-side events, deduplicated with the browser
 * Pixel via a shared event_id generated on the client.
 * Consent-gated: events without consent=true are never forwarded.
 * Stores every attempt in the DB so the dashboard shows real, honest data.
 */
const ALLOWED = ["PageView", "ViewContent", "Search", "AddToCart", "InitiateCheckout", "Purchase", "Lead", "Contact", "CustomizeProduct"];

export async function POST(req) {
  const conn = await prisma.metaConnection.findFirst();
  const pixelId = conn?.pixelId || process.env.META_PIXEL_ID || "";
  const token = conn?.token || process.env.META_CAPI_TOKEN || "";
  const configured = !!(pixelId && token);

  let payload = {};
  try { payload = await req.json(); } catch { }
  const { eventName, eventId, eventIdClient, userData = {}, customData = {}, consent, actionSource = "website", eventSourceUrl } = payload;

  if (!ALLOWED.includes(eventName)) {
    return NextResponse.json({ error: "Unsupported event" }, { status: 400 });
  }
  if (consent !== true) {
    // Honour the visitor's consent choice — record nothing to Meta.
    return NextResponse.json({ ok: false, forwarded: false, reason: "consent_not_given", configured });
  }
  const id = eventId || eventIdClient || crypto.randomUUID();

  let forwarded = false, response = null;
  if (configured) {
    try {
      const res = await fetch(`https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [{
            event_name: eventName,
            event_time: Math.floor(Date.now() / 1000),
            event_id: id, // shared with browser Pixel for deduplication
            action_source: actionSource,
            event_source_url: eventSourceUrl,
            user_data: {
              client_ip_address: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
              client_user_agent: req.headers.get("user-agent") || undefined,
              ...userData, // pre-hashed (SHA-256) from the client; never raw PII
            },
            custom_data: customData,
          }],
        }),
      });
      response = await res.json().catch(() => null);
      forwarded = res.ok && !response?.error;
    } catch (e) {
      response = { error: String(e?.message || e) };
    }
  }

  // Honest audit trail — the admin dashboard reads this, never fabricated stats.
  await prisma.auditLog.create({
    data: { actor: "capi", action: eventName, detail: JSON.stringify({ eventId: id, forwarded, configured, error: response?.error || null }) },
  });

  return NextResponse.json({ ok: true, forwarded, configured, eventId: id, metaResponse: configured ? response : null });
}
