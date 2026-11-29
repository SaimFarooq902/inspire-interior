import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Meta Marketing API bridge for the Admin Command Center.
 * Every endpoint reports an honest configuration status — nothing is
 * simulated. Live calls only happen when the owner's own credentials
 * (stored in MetaConnection) are present.
 */
function requireAdmin(req) {
  const ok = (req.headers.get("cookie") || "").includes("inspire_admin=1");
  return ok ? null : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

async function getConnection() {
  return prisma.metaConnection.findFirst() || prisma.metaConnection.create({ data: { label: "Meta Business (owner account)" } });
}

const GRAPH = "https://graph.facebook.com/v19.0";

async function graph(path, token, params = {}, method = "GET") {
  const url = new URL(GRAPH + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    ...(method !== "GET" ? { body: JSON.stringify(params) } : {}),
  });
  return { ok: res.ok, status: res.status, data: await res.json().catch(() => null) };
}

// GET → connection status + live ad accounts/pages when connected
export async function GET(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const conn = await getConnection();
  const configured = !!(conn.adAccountId && conn.token);

  let live = null;
  if (configured && conn.token) {
    const [me, campaignFields] = await Promise.all([
      graph("/me", conn.token, { fields: "id,name" }),
      conn.adAccountId ? graph(`/${conn.adAccountId}/campaigns`, conn.token, { fields: "id,name,status,objective,daily_budget,lifetime_budget", limit: "50" }) : Promise.resolve(null),
    ]);
    live = {
      me: me.data && !me.data.error ? me.data : null,
      error: me.data?.error?.message || campaignFields?.data?.error?.message || null,
      campaigns: campaignFields?.data?.data || null,
    };
  }

  return NextResponse.json({
    connection: {
      id: conn.id, label: conn.label, adAccountId: conn.adAccountId, pageId: conn.pageId,
      pixelId: conn.pixelId, appId: conn.appId, status: conn.status, lastSyncAt: conn.lastSyncAt,
      hasToken: !!conn.token,
    },
    configured,
    live,
    setupHelp: {
      business: "https://business.facebook.com/settings",
      adsManager: "https://adsmanager.facebook.com",
      eventsManager: "https://business.facebook.com/events_manager2",
      marketingApiDocs: "https://developers.facebook.com/docs/marketing-api",
    },
  });
}

// POST → save owner credentials (token stored server-side only), or run a test sync
export async function POST(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const conn = await getConnection();

  if (body.action === "test") {
    if (!conn.adAccountId || !conn.token) {
      return NextResponse.json({ ok: false, status: "not_configured", message: "Add the owner's Ad Account ID and access token first — no simulated connection is shown." });
    }
    const r = await graph("/me", conn.token, { fields: "id,name" });
    const ok = r.ok && !r.data?.error;
    await prisma.metaConnection.update({
      where: { id: conn.id },
      data: { status: ok ? "connected" : "error", lastSyncAt: ok ? new Date() : conn.lastSyncAt },
    });
    return NextResponse.json({ ok, status: ok ? "connected" : "error", message: ok ? "Connected to Meta as " + (r.data.name || r.data.id) : "Meta returned an error: " + (r.data?.error?.message || "unknown") });
  }

  // save settings
  const data = {};
  for (const f of ["label", "adAccountId", "pageId", "pixelId", "appId"]) if (body[f] !== undefined) data[f] = String(body[f]).trim();
  if (body.appSecret) data.appSecret = String(body.appSecret).trim();
  if (body.token) data.token = String(body.token).trim();
  await prisma.metaConnection.update({ where: { id: conn.id }, data });
  return NextResponse.json({ ok: true, saved: Object.keys(data) });
}
