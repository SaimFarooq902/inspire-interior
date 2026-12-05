import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

export async function GET(req, { params }) {
  const denied = await requireAdmin(req, ["super", "staff"]);
  if (denied) return denied;

  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      orders: {
        orderBy: { createdAt: "desc" },
        select: { id: true, number: true, total: true, status: true, paymentStatus: true, createdAt: true },
      },
      quotes: {
        orderBy: { createdAt: "desc" },
        select: { id: true, ref: true, productType: true, status: true, createdAt: true },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, rating: true, comment: true, createdAt: true },
      },
      tickets: {
        orderBy: { createdAt: "desc" },
        select: { id: true, subject: true, status: true, createdAt: true },
      },
    },
  });

  if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  const inquiries = await prisma.lead.findMany({
    where: { email: customer.email },
    orderBy: { createdAt: "desc" },
    select: { id: true, kind: true, status: true, message: true, createdAt: true },
  });
  return NextResponse.json({ customer: { ...customer, inquiries } });
}
