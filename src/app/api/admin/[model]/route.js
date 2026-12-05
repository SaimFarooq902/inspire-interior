import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminUser, requireAdmin } from "@/lib/adminAuth";

const models = {
  products: prisma.product,
  categories: prisma.category,
  banners: prisma.banner,
  services: prisma.service,
  testimonials: prisma.testimonial,
  projects: prisma.project,
  social: prisma.socialPost,
  orders: prisma.order,
  content: prisma.siteContent,
  coupons: prisma.coupon,
  materials: prisma.material,
  quotations: prisma.quotation,
  leads: prisma.lead,
  reviews: prisma.review,
  customers: prisma.customer,
  announcements: prisma.announcement,
  tickets: prisma.supportTicket,
  payments: prisma.payment,
  production: prisma.productionJob,
  subscribers: prisma.newsletterSubscriber,
};

// date fields that need coercion from string
const dateFields = ["endsAt", "expiresAt", "deadline", "startsAt", "ownerApprovedAt"];

function coerce(model, data) {
  const out = { ...data };
  for (const f of dateFields) {
    if (out[f] !== undefined && out[f] !== null && out[f] !== "") out[f] = new Date(out[f]);
    else if (out[f] === "") out[f] = null;
  }
  const TEXTUAL = ["sku", "image", "slug", "name", "title", "desc", "quote", "caption", "link", "location", "icon", "status", "style", "slot", "platform", "kind", "value", "key", "email", "phone", "address", "city", "emirate", "notes", "subtitle", "ctaText", "ctaHref", "mobileImage", "video", "discount", "gallery", "material", "description", "beforeImg", "afterImg", "password", "username", "paymentMethod", "properties", "finishes", "id", "endsAt", "expiresAt"];
  for (const [k, v] of Object.entries(out)) {
    if (v === "true") out[k] = true;
    else if (v === "false") out[k] = false;
    else if (typeof v === "string" && v !== "" && !isNaN(Number(v)) && !TEXTUAL.includes(k)) {
      out[k] = Number(v);
    }
  }
  return out;
}

export async function GET(req, { params }) {
  const denied = await requireAdmin(req, ["super", "staff"]);
  if (denied) return denied;
  if (!models[params.model]) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const admin = await getAdminUser(req);
  if (admin.role === "staff" && !["orders", "customers", "leads"].includes(params.model)) {
    return NextResponse.json({ error: "This staff role cannot view that record type" }, { status: 403 });
  }
  const rows = params.model === "customers"
    ? await prisma.customer.findMany({
      take: 500,
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, phone: true, createdAt: true },
    })
    : params.model === "orders"
      ? await prisma.order.findMany({
        take: 500,
        orderBy: { createdAt: "desc" },
        include: { items: true, production: { include: { updates: { orderBy: { createdAt: "asc" } } } } },
      })
    : await models[params.model].findMany({ take: 500 });
  return NextResponse.json({ rows });
}

export async function POST(req, { params }) {
  const denied = await requireAdmin(req, ["super", "staff"]);
  if (denied) return denied;
  const admin = await getAdminUser(req);
  const m = models[params.model];
  if (!m) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const data = coerce(params.model, await req.json());
  if (admin.role === "staff" && (params.model !== "leads" || data.action !== "note")) {
    return NextResponse.json({ error: "This staff role cannot create that record" }, { status: 403 });
  }

  // Lead CRM follow-up log (stage history)
  if (params.model === "leads" && data.action === "note") {
    const ev = await prisma.leadEvent.create({ data: { leadId: Number(data.leadId), stage: String(data.stage || "note"), note: String(data.note || ""), actor: admin.username } });
    await prisma.auditLog.create({ data: { actor: admin.username, action: "lead_note_added", detail: `leadId=${data.leadId}` } });
    return NextResponse.json({ ok: true, event: ev });
  }
  if (params.model === "content") {
    const row = await m.upsert({ where: { key: data.key }, update: { value: data.value }, create: data });
    await prisma.auditLog.create({ data: { actor: admin.username, action: "content_updated", detail: String(data.key || "").slice(0, 100) } });
    return NextResponse.json({ row });
  }
  if (params.model === "orders") {
    const { id, ...rest } = data;
    const row = await m.update({ where: { id: Number(id) }, data: rest });
    await prisma.auditLog.create({ data: { actor: admin.username, action: "order_updated", detail: `${row.number} ${rest.status ? `status=${rest.status}` : ""}`.trim() } });
    // mirror status changes into production workflow
    if (rest.status) {
      const job = await prisma.productionJob.findUnique({ where: { orderId: Number(id) } });
      if (job) await prisma.productionJob.update({ where: { id: job.id }, data: { stage: rest.status } });
    }
    return NextResponse.json({ row });
  }
  const row = await m.create({ data });
  await prisma.auditLog.create({ data: { actor: admin.username, action: `${params.model}_created`, detail: `id=${row.id}` } });
  return NextResponse.json({ row });
}

export async function PATCH(req, { params }) {
  const denied = await requireAdmin(req, ["super", "staff"]);
  if (denied) return denied;
  const admin = await getAdminUser(req);
  const m = models[params.model];
  if (!m) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const body = await req.json();
  if (admin.role === "staff") {
    const allowedFields = params.model === "orders" ? ["id", "status", "adminNotes"] : params.model === "leads" ? ["id", "status"] : [];
    if (!allowedFields.length || Object.keys(body).some(field => !allowedFields.includes(field))) {
      return NextResponse.json({ error: "This staff role cannot change those fields" }, { status: 403 });
    }
    if (params.model === "orders" && body.status !== undefined && !["new", "confirmed", "measurement", "production", "finishing", "quality", "dispatched", "delivered", "cancelled"].includes(body.status)) {
      return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
    }
    if (params.model === "leads" && body.status !== undefined && !["new", "contacted", "qualified", "consultation", "quotation_sent", "negotiation", "won", "lost"].includes(body.status)) {
      return NextResponse.json({ error: "Invalid lead status" }, { status: 400 });
    }
  }
  const { id, ...data } = coerce(params.model, body);
  const previousOrder = params.model === "orders"
    ? await prisma.order.findUnique({
      where: { id: Number(id) },
      select: { id: true, number: true, customerId: true, status: true },
    })
    : null;
  const previousRow = params.model !== "orders"
    ? await m.findUnique({ where: { id: Number(id) } })
    : null;
  const row = await m.update({ where: { id: Number(id) }, data });
  await prisma.auditLog.create({ data: { actor: admin.username, action: `${params.model}_updated`, detail: `id=${row.id}` } });
  if (previousOrder?.customerId && data.status && data.status !== previousOrder.status) {
    const statusLabel = String(data.status).replace(/[-_]/g, " ");
    await prisma.customerNotification.create({
      data: {
        customerId: previousOrder.customerId,
        orderId: previousOrder.id,
        kind: "order_update",
        title: "Your order has been updated",
        message: `Order ${previousOrder.number} is now ${statusLabel}. Sign in to your account to see its latest progress.`,
      },
    });
  }
  if (params.model === "quotations" && previousRow?.customerId && data.status && data.status !== previousRow.status) {
    await prisma.customerNotification.create({
      data: {
        customerId: previousRow.customerId,
        kind: "quotation_update",
        title: "Your quotation has been updated",
        message: `Quotation ${row.ref} is now ${String(data.status).replace(/[-_]/g, " ")}. Sign in to your account to view the latest details.`,
      },
    });
  }
  if (params.model === "tickets" && previousRow?.customerId && data.reply && data.reply !== previousRow.reply) {
    await prisma.customerNotification.create({
      data: {
        customerId: previousRow.customerId,
        kind: "support_reply",
        title: "Support replied to your request",
        message: `There is a new reply on “${row.subject}”. Sign in to your account to read it.`,
      },
    });
  }
  if (params.model === "quotations" && data.status === "converted" && row.ref) {
    // Convert quotation → order (draft, unpaid, custom commission)
    const seq = (await prisma.order.count()) + 1;
    await prisma.order.create({
      data: {
        number: "INS-" + new Date().getFullYear() + "-" + String(seq).padStart(5, "0"),
        name: row.name, email: row.email, phone: row.phone, address: "To be confirmed", total: Number(row.adminPrice || row.estimate || 0),
        paymentMethod: "advance", status: "confirmed",
        notes: "Converted from quotation " + row.ref,
        items: { create: [{ productId: (await prisma.product.findFirst())?.id || 1, name: row.productType + " (custom)", price: Number(row.adminPrice || row.estimate || 0), qty: row.qty }] },
      },
    });
  }
  return NextResponse.json({ row });
}

export async function DELETE(req, { params }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const m = models[params.model];
  if (!m) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (params.model === "orders") {
    await prisma.orderItem.deleteMany({ where: { orderId: id } });
  }
  await m.delete({ where: { id } });
  await prisma.auditLog.create({ data: { actor: "admin", action: `${params.model}_deleted`, detail: `id=${id}` } });
  return NextResponse.json({ ok: true });
}
