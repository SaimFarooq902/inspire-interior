import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Ad Creative Studio — multilingual creative variants for campaigns (en / ar / ur)
function requireAdmin(req) {
  return (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const campaignId = new URL(req.url).searchParams.get("campaignId");
  const creatives = await prisma.adCreative.findMany({
    where: campaignId ? { campaignId: Number(campaignId) } : {},
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ creatives });
}

export async function POST(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const data = {
    campaignId: body.campaignId ? Number(body.campaignId) : null,
    name: String(body.name || "Untitled creative"),
    placement: body.placement || "feed",
    format: ["1:1", "9:16", "4:5"].includes(body.format) ? body.format : "1:1",
    language: ["en", "ar", "ur"].includes(body.language) ? body.language : "en",
    headline: String(body.headline || "").slice(0, 200),
    description: String(body.description || "").slice(0, 300),
    ctaLabel: String(body.ctaLabel || "Learn More").slice(0, 60),
    destination: String(body.destination || "/uae").slice(0, 200),
    image: String(body.image || ""), video: String(body.video || ""),
    variant: String(body.variant || "A").slice(0, 8),
  };
  const creative = await prisma.adCreative.create({ data });
  return NextResponse.json({ ok: true, creative });
}

export async function PATCH(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const id = Number(body.id);
  const data = {};
  if (body.approved !== undefined) data.approved = !!body.approved; // creative review step
  for (const f of ["headline", "description", "ctaLabel", "destination", "image", "video", "placement", "format", "language", "variant", "name"]) {
    if (body[f] !== undefined) data[f] = String(body[f]);
  }
  const creative = await prisma.adCreative.update({ where: { id }, data });
  return NextResponse.json({ ok: true, creative });
}

export async function DELETE(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const id = Number(new URL(req.url).searchParams.get("id"));
  await prisma.adCreative.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
