import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Marketing landing pages (/uae, /uae/dubai, /pakistan, /international, …)
function requireAdmin(req) {
  return (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
function clean(data) {
  const out = { ...data }; delete out.id;
  if (out.active !== undefined) out.active = !!out.active;
  for (const f of ["slug", "regionCode", "title", "subtitle", "heroImage", "body", "seoTitle", "seoDesc"]) {
    if (out[f] !== undefined) out[f] = String(out[f] ?? "");
  }
  if (out.body && typeof out.body === "string") {
    try { JSON.parse(out.body); } catch { out.body = JSON.stringify({ note: out.body }); }
  }
  return out;
}
export async function GET(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  return NextResponse.json({ rows: await prisma.landingPage.findMany({ orderBy: { slug: "asc" } }) });
}
export async function POST(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const data = clean(await req.json());
  if (!data.slug || !data.regionCode || !data.title) return NextResponse.json({ error: "slug, regionCode and title are required" }, { status: 400 });
  const exists = await prisma.landingPage.findUnique({ where: { slug: data.slug } });
  if (exists) return NextResponse.json({ error: "A landing page with this slug already exists — keep SEO content unique per market" }, { status: 400 });
  return NextResponse.json({ row: await prisma.landingPage.create({ data }) });
}
export async function PATCH(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const { id, ...data } = clean(body);
  return NextResponse.json({ row: await prisma.landingPage.update({ where: { id: Number(id) }, data }) });
}
export async function DELETE(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  await prisma.landingPage.delete({ where: { id: Number(new URL(req.url).searchParams.get("id")) } });
  return NextResponse.json({ ok: true });
}
