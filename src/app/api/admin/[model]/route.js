import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Server-side admin session guard for every admin API call.
function requireAdmin(req) {
  const ok = (req.headers.get("cookie") || "").includes("inspire_admin=1");
  return ok ? null : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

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
  const denied = requireAdmin(req);
  if (denied) return denied;
  if (!models[params.model]) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const rows = await models[params.model].findMany({ take: 500 });
  return NextResponse.json({ rows });
}

export async function POST(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const m = models[params.model];
  if (!m) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const data = coerce(params.model, await req.json());

  // Lead CRM follow-up log (stage history)
  if (params.model === "leads" && data.action === "note") {
    const ev = await prisma.leadEvent.create({ data: { leadId: Number(data.leadId), stage: String(data.stage || "note"), note: String(data.note || ""), actor: "admin" } });
    return NextResponse.json({ ok: true, event: ev });
  }
  if (params.model === "content") {
    const row = await m.upsert({ where: { key: data.key }, update: { value: data.value }, create: data });
    return NextResponse.json({ row });
  }
  if (params.model === "orders") {
    const { id, ...rest } = data;
    const row = await m.update({ where: { id: Number(id) }, data: rest });
    // mirror status changes into production workflow
    if (rest.status) {
      const job = await prisma.productionJob.findUnique({ where: { orderId: Number(id) } });
      if (job) await prisma.productionJob.update({ where: { id: job.id }, data: { stage: rest.status } });
    }
    return NextResponse.json({ row });
  }
  const row = await m.create({ data });
  return NextResponse.json({ row });
}

export async function PATCH(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const m = models[params.model];
  if (!m) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const body = await req.json();
  const { id, ...data } = coerce(params.model, body);
  const row = await m.update({ where: { id: Number(id) }, data });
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
  const denied = requireAdmin(req);
  if (denied) return denied;
  const m = models[params.model];
  if (!m) return NextResponse.json({ error: "Unknown model" }, { status: 404 });
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (params.model === "orders") {
    await prisma.orderItem.deleteMany({ where: { orderId: id } });
  }
  await m.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
