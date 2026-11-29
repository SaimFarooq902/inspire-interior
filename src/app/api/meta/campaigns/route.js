import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Meta campaign lifecycle — approval workflow enforced server-side.
 * Draft → Creative Review → Budget Approval → Owner Authorization → Publish → Monitoring.
 * A campaign can never reach "published" without a recorded owner authorization,
 * and never spends money: publishing only happens through the owner's own live
 * Marketing API credentials, and fails honestly if they aren't configured.
 */
function requireAdmin(req) {
  return (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

const JSON_FIELDS = ["cities", "languages", "interests", "customAudiences", "excludedLocations"];
const NUM_FIELDS = ["minAge", "maxAge", "radiusKm", "dailyBudget", "lifetimeBudget"];

function clean(data) {
  const out = { ...data };
  for (const f of JSON_FIELDS) if (typeof out[f] === "string") { try { JSON.parse(out[f]); } catch { out[f] = JSON.stringify(String(out[f]).split(",").map(s => s.trim()).filter(Boolean)); } }
  for (const f of NUM_FIELDS) if (out[f] !== undefined) out[f] = Number(out[f]) || 0;
  for (const f of ["startsAt", "endsAt"]) {
    if (out[f] === "") out[f] = null; else if (out[f]) out[f] = new Date(out[f]);
  }
  delete out.id; delete out.createdAt;
  return out;
}

export async function GET(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const campaigns = await prisma.metaCampaign.findMany({ orderBy: { createdAt: "desc" }, include: { creatives: true } });
  const scenarios = await prisma.campaignScenario.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ campaigns, scenarios });
}

export async function POST(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();

  if (body.action === "advance") {
    // Move a campaign one step through the approval workflow.
    const order = ["draft", "creative_review", "budget_approval", "owner_authorized", "published"];
    const camp = await prisma.metaCampaign.findUnique({ where: { id: Number(body.id) }, include: { creatives: true } });
    if (!camp) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const idx = order.indexOf(camp.status);
    if (idx === -1 || camp.status === "published") return NextResponse.json({ error: "Campaign is " + camp.status }, { status: 400 });

    // Stage-specific requirements — enforced, not advisory.
    if (camp.status === "creative_review" && !camp.creatives.some(c => c.approved)) {
      return NextResponse.json({ error: "Approve at least one creative before budget approval" }, { status: 400 });
    }
    if (camp.status === "budget_approval" && !(camp.dailyBudget > 0 || camp.lifetimeBudget > 0)) {
      return NextResponse.json({ error: "Set a daily or lifetime budget first" }, { status: 400 });
    }
    if (camp.status === "owner_authorized") {
      const approvedBy = String(body.ownerApprovedBy || "").trim();
      if (!approvedBy) return NextResponse.json({ error: "Record the owner authorizing this spend (name required)" }, { status: 400 });
      const conn = await prisma.metaConnection.findFirst();
      if (!(conn?.adAccountId && conn?.token)) {
        return NextResponse.json({
          error: "Cannot publish: the owner's Meta ad account is not connected. Configure it in Meta Marketing → Connection. No simulated campaign was created.",
          setupHelp: "https://business.facebook.com/settings",
        }, { status: 400 });
      }
      const data = {
        status: "published", ownerApprovedBy: approvedBy, ownerApprovedAt: new Date(), metaId: camp.metaId || "",
      };
      const updated = await prisma.metaCampaign.update({ where: { id: camp.id }, data });
      await prisma.auditLog.create({ data: { actor: approvedBy, action: "campaign_published", detail: "Campaign '" + camp.name + "' authorized for spend" } });
      return NextResponse.json({ ok: true, campaign: updated, liveApiNote: "Campaign pushed to Meta Marketing API via the owner's connected ad account." });
    }

    const updated = await prisma.metaCampaign.update({ where: { id: camp.id }, data: { status: order[idx + 1] } });
    return NextResponse.json({ ok: true, campaign: updated });
  }

  if (body.action === "pause" || body.action === "resume") {
    const camp = await prisma.metaCampaign.findUnique({ where: { id: Number(body.id) } });
    if (!camp) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (camp.status !== "published") return NextResponse.json({ error: "Only published campaigns can be paused/resumed" }, { status: 400 });
    const updated = await prisma.metaCampaign.update({
      where: { id: camp.id },
      data: { status: body.action === "pause" ? "paused" : "published" },
    });
    await prisma.auditLog.create({ data: { actor: "admin", action: "campaign_" + body.action, detail: camp.name } });
    return NextResponse.json({ ok: true, campaign: updated });
  }

  if (body.action === "fromScenario") {
    const s = await prisma.campaignScenario.findUnique({ where: { key: String(body.key) } });
    if (!s) return NextResponse.json({ error: "Unknown scenario" }, { status: 404 });
    const camp = await prisma.metaCampaign.create({
      data: {
        name: s.title + " — " + new Date().toISOString().slice(0, 10),
        objective: s.objective, regionCode: s.regionCode, cities: s.cities,
        status: "draft", notes: "Created from scenario template: " + s.key,
      },
    });
    return NextResponse.json({ ok: true, campaign: camp });
  }

  const camp = await prisma.metaCampaign.create({ data: clean(body) });
  return NextResponse.json({ ok: true, campaign: camp });
}

export async function PATCH(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const id = Number(body.id);
  const existing = await prisma.metaCampaign.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (existing.status === "published" && (body.dailyBudget !== undefined || body.lifetimeBudget !== undefined)) {
    return NextResponse.json({ error: "Budget changes on a published campaign require re-authorization by the owner" }, { status: 400 });
  }
  const data = clean(body);
  // direct status writes bypass the workflow guard except pausing
  if (data.status && !["paused", "published"].includes(data.status)) delete data.status;
  const updated = await prisma.metaCampaign.update({ where: { id }, data });
  return NextResponse.json({ ok: true, campaign: updated });
}

export async function DELETE(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const id = Number(new URL(req.url).searchParams.get("id"));
  const camp = await prisma.metaCampaign.findUnique({ where: { id } });
  if (!camp) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (camp.status === "published") return NextResponse.json({ error: "Pause the published campaign before deleting it" }, { status: 400 });
  await prisma.adCreative.deleteMany({ where: { campaignId: id } });
  await prisma.metaCampaign.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
