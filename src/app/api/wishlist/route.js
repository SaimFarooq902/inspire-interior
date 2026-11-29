import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionId } from "@/lib/session";

export async function GET() {
  const sid = await getSessionId();
  const items = await prisma.wishlistItem.findMany({
    where: { sessionId: sid },
    include: { product: true },
  });
  return NextResponse.json({
    items: items.map((i) => ({
      id: i.id,
      product: { id: i.product.id, name: i.product.name, slug: i.product.slug, price: i.product.price, image: i.product.image },
    })),
  });
}

export async function POST(req) {
  const { productId } = await req.json();
  const sid = await getSessionId();
  const existing = await prisma.wishlistItem.findUnique({
    where: { sessionId_productId: { sessionId: sid, productId } },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, added: false });
  }
  await prisma.wishlistItem.create({ data: { sessionId: sid, productId } });
  return NextResponse.json({ ok: true, added: true });
}
