import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

const EXPOSE = { id: true, name: true, email: true, phone: true, createdAt: true };

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === "register") {
    const { name, email, password, phone } = body;
    if (!name || !email || !password || password.length < 8) {
      return NextResponse.json({ error: "Name, email and a password of 8+ characters are required" }, { status: 400 });
    }
    const exists = await prisma.customer.findUnique({ where: { email: email.toLowerCase() } });
    if (exists) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    const customer = await prisma.customer.create({
      data: { name, email: email.toLowerCase(), phone: phone || "", password: await bcrypt.hash(password, 10) },
    });
    const res = NextResponse.json({ customer: { id: customer.id, name: customer.name, email: customer.email } });
    res.cookies.set("inspire_customer", String(customer.id), { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
    return res;
  }

  if (action === "login") {
    const { email, password } = body;
    const customer = await prisma.customer.findUnique({ where: { email: (email || "").toLowerCase() } });
    if (!customer || !(await bcrypt.compare(password || "", customer.password))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const res = NextResponse.json({ customer: { id: customer.id, name: customer.name, email: customer.email } });
    res.cookies.set("inspire_customer", String(customer.id), { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
    return res;
  }

  if (action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.set("inspire_customer", "", { maxAge: 0, path: "/" });
    return res;
  }

  if (action === "update") {
    const id = Number(req.headers.get("x-customer-id"));
    if (!id) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    const data = {};
    if (body.name) data.name = body.name;
    if (body.phone !== undefined) data.phone = body.phone;
    if (body.password) data.password = await bcrypt.hash(body.password, 10);
    const customer = await prisma.customer.update({ where: { id }, data, select: EXPOSE });
    return NextResponse.json({ customer });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const cookie = req.headers.get("cookie") || "";
  const m = cookie.match(/inspire_customer=(\d+)/);
  if (!m) return NextResponse.json({ customer: null });
  const customer = await prisma.customer.findUnique({
    where: { id: Number(m[1]) },
    select: { id: true, name: true, email: true, phone: true, createdAt: true, addresses: true, orders: { orderBy: { createdAt: "desc" } }, quotes: true, tickets: true },
  });
  if (!customer) return NextResponse.json({ customer: null });
  return NextResponse.json({ customer });
}
