import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Social media performance dashboard — real connected-account data only.
 * Meta insights are fetched live when the connection is configured; every
 * number the UI can't verify is returned as null with an explicit status,
 * never a simulated figure. Website-side metrics come from our own database.
 */
function requireAdmin(req) {
  return (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

const GRAPH = "https://graph.facebook.com/v19.0";

export async function GET(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const { searchParams } = new URL(req.url);
  const since = searchParams.get("since");
  const conn = await prisma.metaConnection.findFirst();
  const configured = !!(conn?.adAccountId && conn?.token);

  // ---- Own database: what we actually know about leads & purchases ----
  const sinceDate = since ? new Date(since) : null;
  const leads = await prisma.lead.findMany({
    where: sinceDate ? { createdAt: { gte: sinceDate } } : {},
    select: { status: true, source: true, campaign: true, country: true, city: true, createdAt: true },
  });
  const orders = await prisma.order.findMany({
    where: sinceDate ? { createdAt: { gte: sinceDate } } : {},
    select: { total: true, paymentStatus: true, createdAt: true },
  });

  const leadsBySource = {};
  for (const l of leads) {
    const k = l.source || (l.campaign ? "campaign: " + l.campaign : "unknown");
    leadsBySource[k] = (leadsBySource[k] || 0) + 1;
  }
  const qualified = leads.filter(l => !["new", "contacted"].includes(l.status)).length;

  // ---- Live Meta insights (organic + paid) when connected ----
  let meta = null;
  if (configured) {
    try {
      const url = new URL(`${GRAPH}/${conn.adAccountId}/insights`);
      url.searchParams.set("access_token", conn.token);
      url.searchParams.set("fields", "impressions,reach,clicks,spend,cpp,cpm");
      url.searchParams.set("date_preset", since ? "maximum" : "last_30d");
      if (since) { url.searchParams.set("time_range", JSON.stringify({ since, until: new Date().toISOString().slice(0, 10) })); }
      const res = await fetch(url);
      const data = await res.json().catch(() => null);
      const row = data?.data?.[0] || null;
      meta = row && !data?.error ? {
        impressions: Number(row.impressions || 0), reach: Number(row.reach || 0),
        clicks: Number(row.clicks || 0), spend: Number(row.spend || 0),
        cpp: row.cpp || null, cpm: row.cpm || null,
      } : { error: data?.error?.message || "No insight rows returned" };
      await prisma.metaConnection.update({ where: { id: conn.id }, data: { lastSyncAt: new Date() } });
    } catch (e) {
      meta = { error: String(e?.message || e) };
    }
  }

  // Cost per qualified lead — only meaningful when real spend exists.
  const spend = meta && !meta.error ? meta.spend : null;
  const cpql = spend != null && qualified > 0 ? Math.round(spend / qualified * 100) / 100 : null;

  return NextResponse.json({
    status: { metaConnected: configured, note: configured ? "Live Meta Ads insights for the connected ad account." : "Meta not connected — connect the owner's ad account in Meta Marketing → Connection. No statistics are simulated." },
    meta, // null when not configured — the UI shows a configuration prompt, not fake numbers
    website: {
      leads: leads.length, qualifiedLeads: qualified,
      leadsBySource, whatsappInquiries: leadsBySource["whatsapp"] || 0,
      purchases: orders.filter(o => o.paymentStatus === "paid").length,
      revenue: orders.filter(o => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0),
      costPerQualifiedLead: cpql,
      attributedRevenue: orders.filter(o => o.paymentStatus === "paid" && spend != null).reduce((s, o) => s + o.total, 0),
    },
    roas: (spend != null && spend > 0) ? Math.round((orders.filter(o => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0)) / spend * 100) / 100 : null,
  });
}
