import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

// Delivery zones per market (charge, ETA, availability)
function clean(data) {
  const out = { ...data }; delete out.id;
  out.charge = Number(out.charge) || 0;
  out.etaDays = Number(out.etaDays) || 7;
  if (out.active !== undefined) out.active = !!out.active;
  return out;
}
export async function GET(req) {
  const denied = await requireAdmin(req); if (denied) return denied;
  return NextResponse.json({ rows: await prisma.deliveryZone.findMany({ orderBy: [{ regionCode: "asc" }, { city: "asc" }] }) });
}
export async function POST(req) {
  const denied = await requireAdmin(req); if (denied) return denied;
  const data = clean(await req.json());
  if (!data.regionCode || !data.city) return NextResponse.json({ error: "regionCode and city are required" }, { status: 400 });
  return NextResponse.json({ row: await prisma.deliveryZone.create({ data }) });
}
export async function PATCH(req) {
  const denied = await requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const { id, ...data } = clean(body);
  return NextResponse.json({ row: await prisma.deliveryZone.update({ where: { id: Number(id) }, data }) });
}
export async function DELETE(req) {
  const denied = await requireAdmin(req); if (denied) return denied;
  await prisma.deliveryZone.delete({ where: { id: Number(new URL(req.url).searchParams.get("id")) } });
  return NextResponse.json({ ok: true });
}
