import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { clearCustomerSession, createCustomerSession, getCustomerId, setCustomerSessionCookie } from "@/lib/customerAuth";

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
    setCustomerSessionCookie(res, await createCustomerSession(customer.id));
    return res;
  }

  if (action === "login") {
    const { email, password } = body;
    const customer = await prisma.customer.findUnique({ where: { email: (email || "").toLowerCase() } });
    if (!customer || !(await bcrypt.compare(password || "", customer.password))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const res = NextResponse.json({ customer: { id: customer.id, name: customer.name, email: customer.email } });
    setCustomerSessionCookie(res, await createCustomerSession(customer.id));
    return res;
  }

  if (action === "logout") {
    const res = NextResponse.json({ ok: true });
    await clearCustomerSession(req, res);
    return res;
  }

  if (action === "update") {
    const id = await getCustomerId(req);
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
  const id = await getCustomerId(req);
  if (!id) return NextResponse.json({ customer: null });
  const customer = await prisma.customer.findUnique({
    where: { id },
    select: {
      id: true, name: true, email: true, phone: true, createdAt: true, addresses: true,
      orders: { orderBy: { createdAt: "desc" }, include: { items: true } },
      quotes: { orderBy: { createdAt: "desc" } },
      tickets: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!customer) return NextResponse.json({ customer: null });
  return NextResponse.json({ customer });
}
