import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

export async function GET(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { searchParams } = new URL(req.url);
  const model = searchParams.get("type") || "leads";

  try {
    let rows = [];
    let filename = `Inspire_${model}_${new Date().toISOString().slice(0, 10)}.csv`;
    let headers = [];
    let lines = [];

    if (model === "leads") {
      rows = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
      headers = ["ID", "Kind", "Name", "Email", "Phone", "Country", "City", "ProductInterest", "Campaign", "Source", "Status", "CreatedAt"];
      lines = rows.map((r) => [
        r.id,
        `"${r.kind || ""}"`,
        `"${r.name || ""}"`,
        `"${r.email || ""}"`,
        `"${r.phone || ""}"`,
        `"${r.country || ""}"`,
        `"${r.city || ""}"`,
        `"${(r.productInterest || "").replace(/"/g, '""')}"`,
        `"${r.campaign || ""}"`,
        `"${r.source || ""}"`,
        `"${r.status || ""}"`,
        `"${new Date(r.createdAt).toISOString()}"`,
      ]);
    } else if (model === "quotations") {
      rows = await prisma.quotation.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } });
      headers = ["Ref", "Name", "Email", "Phone", "ProductType", "Material", "EstimateAED", "AdminPriceAED", "Status", "CreatedAt"];
      lines = rows.map((r) => [
        `"${r.ref || ""}"`,
        `"${r.name || ""}"`,
        `"${r.email || ""}"`,
        `"${r.phone || ""}"`,
        `"${(r.productType || "").replace(/"/g, '""')}"`,
        `"${r.material || ""}"`,
        r.estimate || 0,
        r.adminPrice || 0,
        `"${r.status || ""}"`,
        `"${new Date(r.createdAt).toISOString()}"`,
      ]);
    } else if (model === "orders") {
      rows = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });
      headers = ["OrderNumber", "Name", "Email", "Phone", "Address", "City", "TotalAED", "PaymentStatus", "ProductionStatus", "CreatedAt"];
      lines = rows.map((r) => [
        `"${r.number || ""}"`,
        `"${r.name || ""}"`,
        `"${r.email || ""}"`,
        `"${r.phone || ""}"`,
        `"${(r.address || "").replace(/"/g, '""')}"`,
        `"${r.city || ""}"`,
        r.total || 0,
        `"${r.paymentStatus || ""}"`,
        `"${r.status || ""}"`,
        `"${new Date(r.createdAt).toISOString()}"`,
      ]);
    }

    const csvText = [headers.join(","), ...lines.map((l) => l.join(","))].join("\n");
    await prisma.auditLog.create({ data: { actor: "admin", action: "data_exported", detail: model } });

    return new NextResponse(csvText, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
