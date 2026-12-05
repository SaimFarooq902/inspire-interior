import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionId } from "@/lib/session";
import { getCustomerId } from "@/lib/customerAuth";

export const TRACKING_STAGES = ["new", "confirmed", "measurement", "production", "finishing", "quality", "dispatched", "delivered"];

const FREIGHT = { "Dubai": 350, "Abu Dhabi": 450, "Sharjah": 350, "Ajman": 400, "Ras Al Khaimah": 500, "Fujairah": 500, "Umm Al Quwain": 400 };

export async function POST(req) {
  try {
    const body = await req.json();
    const sid = await getSessionId();
    const cartItems = await prisma.cartItem.findMany({ where: { sessionId: sid }, include: { product: true } });
    if (!cartItems.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    await prisma.siteEvent.create({ data: { sessionId: sid, kind: "checkout_start", path: "/checkout" } });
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

    const customerId = await getCustomerId(req);
    const seq = (await prisma.order.count()) + 1;
    const number = "INS-" + new Date().getFullYear() + "-" + String(seq).padStart(5, "0");

    const paymentMethod = ["cod", "card", "bank", "advance"].includes(body.paymentMethod) ? body.paymentMethod : "cod";

    const order = await prisma.$transaction(async (tx) => {
      for (const item of cartItems) {
        if (!item.product.trackInventory) continue;
        const changed = await tx.product.updateMany({
          where: { id: item.productId, trackInventory: true, stockQuantity: { gte: item.qty } },
          data: { stockQuantity: { decrement: item.qty } },
        });
        if (changed.count !== 1) {
          const error = new Error(`Insufficient stock for ${item.product.name}`);
          error.code = "INSUFFICIENT_STOCK";
          throw error;
        }
      }

      const created = await tx.order.create({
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

      await tx.payment.create({
        data: { orderId: created.id, method: paymentMethod, amount: total, status: "pending" },
      });
      await tx.productionJob.create({
        data: { orderId: created.id, stage: "measurement", notes: "Awaiting measurement confirmation" },
      });
      await tx.adminNotification.create({
        data: {
          eventKey: `order-${created.id}`,
          kind: "new_order",
          title: "New order received",
          detail: `${created.number} · AED ${created.total.toFixed(2)}`,
          entityId: created.id,
        },
      });
      if (created.customerId) {
        await tx.customerNotification.create({
          data: {
            customerId: created.customerId,
            orderId: created.id,
            kind: "order_update",
            title: "We received your order",
            message: `Order ${created.number} has been received. Sign in to your account to follow its progress.`,
          },
        });
      }

      for (const item of cartItems) {
        if (!item.product.trackInventory) continue;
        const current = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stockQuantity: true, lowStockThreshold: true, name: true },
        });
        if (current.stockQuantity <= current.lowStockThreshold) {
          await tx.adminNotification.create({
            data: {
              eventKey: `stock-${item.productId}-order-${created.id}`,
              kind: current.stockQuantity === 0 ? "out_of_stock" : "low_stock",
              title: current.stockQuantity === 0 ? "Product is out of stock" : "Low stock warning",
              detail: `${current.name}: ${current.stockQuantity} remaining`,
              entityId: item.productId,
            },
          });
        }
      }

      await tx.cartItem.deleteMany({ where: { sessionId: sid } });
      return created;
    });

    return NextResponse.json({ ok: true, orderNumber: order.number, orderId: order.id, total });
  } catch (err) {
    if (err?.code === "INSUFFICIENT_STOCK") {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("checkout error:", err);
    return NextResponse.json({ error: "Checkout failed: " + (err?.message || "unknown") }, { status: 500 });
  }
}
