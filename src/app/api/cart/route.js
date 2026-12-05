import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionId } from "@/lib/session";

export async function GET() {
  const sid = await getSessionId();
  const items = await prisma.cartItem.findMany({
    where: { sessionId: sid },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({
    items: items.map((i) => ({
      id: i.id, qty: i.qty,
      product: { id: i.product.id, name: i.product.name, slug: i.product.slug, price: i.product.price, image: i.product.image, sku: i.product.sku },
    })),
  });
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const productId = Number(body.productId);
  const qty = Number(body.qty ?? 1);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "A valid productId is required" }, { status: 400 });
  }
  if (!Number.isInteger(qty) || qty < 1) {
    return NextResponse.json({ error: "Quantity must be a positive whole number" }, { status: 400 });
  }
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, trackInventory: true, stockQuantity: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  const sid = await getSessionId();
  const existing = await prisma.cartItem.findUnique({
    where: { sessionId_productId: { sessionId: sid, productId } },
  });
  const nextQty = (existing?.qty || 0) + qty;
  if (product.trackInventory && nextQty > product.stockQuantity) {
    return NextResponse.json({ error: "Requested quantity exceeds available stock" }, { status: 409 });
  }
  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { qty: nextQty } });
  } else {
    await prisma.cartItem.create({ data: { sessionId: sid, productId, qty } });
  }
  await prisma.siteEvent.create({ data: { sessionId: sid, kind: "cart_add", path: "/shop" } });
  return NextResponse.json({ ok: true, productId, qty });
}

export async function PATCH(req) {
  const { id, qty } = await req.json();
  const sid = await getSessionId();
  const item = await prisma.cartItem.findFirst({
    where: { id: Number(id), sessionId: sid },
    include: { product: { select: { trackInventory: true, stockQuantity: true } } },
  });
  if (!item) return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
  if (!Number.isInteger(Number(qty))) return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
  if (Number(qty) <= 0) await prisma.cartItem.delete({ where: { id: item.id } });
  else if (item.product.trackInventory && Number(qty) > item.product.stockQuantity) {
    return NextResponse.json({ error: "Requested quantity exceeds available stock" }, { status: 409 });
  } else await prisma.cartItem.update({ where: { id: item.id }, data: { qty: Number(qty) } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("clear") === "1") {
    const sid = await getSessionId();
    await prisma.cartItem.deleteMany({ where: { sessionId: sid } });
  }
  return NextResponse.json({ ok: true });
}
