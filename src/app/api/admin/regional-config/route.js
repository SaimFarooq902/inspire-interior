import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Regional markets configuration (currency, VAT, contacts, languages)
function requireAdmin(req) {
  return (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
const NUM = ["exchangeRate", "vatPercent", "sortOrder"];
const BOOL = ["active", "rtlSupport"];

function clean(data) {
  const out = { ...data }; delete out.id;
  for (const f of NUM) if (out[f] !== undefined && out[f] !== "") out[f] = Number(out[f]) || 0;
  for (const f of BOOL) if (out[f] !== undefined) out[f] = !!out[f];
  if (out.languages && typeof out.languages === "string") {
    try { JSON.parse(out.languages); } catch { out.languages = JSON.stringify(out.languages.split(",").map(s => s.trim()).filter(Boolean)); }
  }
  return out;
}

export async function GET(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  return NextResponse.json({ rows: await prisma.region.findMany({ orderBy: { sortOrder: "asc" } }) });
}
export async function POST(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const data = clean(await req.json());
  if (!data.code) return NextResponse.json({ error: "code is required" }, { status: 400 });
  return NextResponse.json({ row: await prisma.region.create({ data }) });
}
export async function PATCH(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const { id, ...data } = clean(body);
  return NextResponse.json({ row: await prisma.region.update({ where: { id: Number(id) }, data }) });
}
export async function DELETE(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  await prisma.region.delete({ where: { id: Number(new URL(req.url).searchParams.get("id")) } });
  return NextResponse.json({ ok: true });
}
