import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Server-side coupon validation — the only trusted source
export async function POST(req) {
  const { code, subtotal } = await req.json();
  const coupon = await prisma.coupon.findUnique({ where: { code: (code || "").toUpperCase().trim() } });
  if (!coupon || !coupon.active) return NextResponse.json({ valid: false, reason: "Invalid code" });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return NextResponse.json({ valid: false, reason: "Coupon expired" });
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return NextResponse.json({ valid: false, reason: "Coupon usage limit reached" });
  if (subtotal < coupon.minOrder) return NextResponse.json({ valid: false, reason: `Minimum order AED ${coupon.minOrder}` });
  let discount = coupon.type === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  return NextResponse.json({
    valid: true, code: coupon.code, discount: Math.round(discount * 100) / 100,
    label: coupon.type === "percent" ? `${coupon.value}% off` : `AED ${coupon.value} off`,
  });
}
