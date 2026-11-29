import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ results: [] });
  const results = await prisma.product.findMany({
    where: { active: true, OR: [{ name: { contains: q } }, { category: { contains: q } }, { material: { contains: q } }] },
    take: 8,
    select: { id: true, name: true, slug: true, price: true, image: true, category: true },
  });
  return NextResponse.json({ results });
}
