import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionId } from "@/lib/session";

export const TRACKING_STAGES = ["new", "confirmed", "measurement", "production", "finishing", "quality", "dispatched", "delivered"];

const FREIGHT = { "Dubai": 350, "Abu Dhabi": 450, "Sharjah": 350, "Ajman": 400, "Ras Al Khaimah": 500, "Fujairah": 500, "Umm Al Quwain": 400 };

export async function POST(req) {
  try {
    const body = await req.json();
    const sid = await getSessionId();
    const cartItems = await prisma.cartItem.findMany({ where: { sessionId: sid }, include: { product: true } });
    if (!cartItems.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    if (!body.name || !body.email || !body.address) {
      return NextResponse.json({ error: "Name, email and address are required" }, { status: 400 });
    }

    const subtotal = cartItems.reduce((s, i) => s + i.product.price * i.qty, 0);

    // Server-validated coupon
    let discount = 0, couponCode = "";
    if (body.couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: String(body.couponCode).toUpperCase().trim() } });
      const usable = coupon && coupon.active && (!coupon.expiresAt || coupon.expiresAt > new Date())
        && (coupon.usageLimit === 0 || coupon.usedCount < coupon.usageLimit)
        && subtotal >= coupon.minOrder;
      if (usable) {
        discount = coupon.type === "percent" ? subtotal * coupon.value / 100 : coupon.value;
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        discount = Math.round(discount * 100) / 100;
        couponCode = coupon.code;
        await prisma.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
      }
    }

    // shipping + 5% VAT
    const shipping = FREIGHT[body.emirate] ?? 450;
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * 0.05 * 100) / 100;
    const total = Math.round((taxable + shipping + tax) * 100) / 100;

    const customerId = Number((req.headers.get("cookie") || "").match(/inspire_customer=(\d+)/)?.[1]) || null;
    const seq = (await prisma.order.count()) + 1;
    const number = "INS-" + new Date().getFullYear() + "-" + String(seq).padStart(5, "0");

    const paymentMethod = ["cod", "card", "bank", "advance"].includes(body.paymentMethod) ? body.paymentMethod : "cod";

    const order = await prisma.order.create({
      data: {
        number, customerId,
        name: body.name, email: body.email, phone: body.phone || "",
        address: body.address, city: body.city || "", emirate: body.emirate || "Dubai",
        notes: body.notes || "", discount, couponCode, shipping, tax, total,
        paymentMethod, paymentStatus: "unpaid",
        items: {
          create: cartItems.map((i) => ({
            productId: i.productId, name: i.product.name, price: i.product.price, qty: i.qty,
          })),
        },
      },
    });

    await prisma.payment.create({
      data: { orderId: order.id, method: paymentMethod, amount: total, status: "pending" },
    });

    await prisma.productionJob.create({
      data: { orderId: order.id, stage: "measurement", notes: "Awaiting measurement confirmation" },
    });

    await prisma.cartItem.deleteMany({ where: { sessionId: sid } });
    return NextResponse.json({ ok: true, orderNumber: order.number, orderId: order.id, total });
  } catch (err) {
    console.error("checkout error:", err);
    return NextResponse.json({ error: "Checkout failed: " + (err?.message || "unknown") }, { status: 500 });
  }
}
