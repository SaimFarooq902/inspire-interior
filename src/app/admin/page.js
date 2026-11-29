"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { toAED } from "@/lib/format";
import MetaModule from "@/components/AdminMetaModule";

const STAGES = ["new", "confirmed", "measurement", "production", "finishing", "quality", "dispatched", "delivered", "cancelled"];

export default function AdminHome() {
  return <CommandCenter />;
}

/* ---------------- Overview ---------------- */
function CommandCenter() {
  const [view, setView] = useState("overview");
  const [stats, setStats] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => { fetch("/api/admin/stats").then(r => r.json()).then(setStats).catch(() => { }); }, []);
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };

  const modules = [
    ["overview", "Overview"], ["orders", "Orders & Production"], ["quotations", "Quotations"],
    ["leads", "Leads & CRM"], ["meta", "Meta Marketing"], ["regional", "Regional Config"], ["coupons", "Coupons"], ["announcements", "Announcements"],
    ["banners", "Banners"], ["reviews", "Reviews"], ["subscribers", "Subscribers"],
    ["products", "Products"], ["categories", "Categories"], ["materials", "Materials"],
    ["services", "Services"], ["projects", "Projects"], ["testimonials", "Testimonials"],
    ["social", "Social Posts"], ["tickets", "Support Tickets"], ["content", "Site Content"],
  ];

  return (
    <div className="min-h-screen bg-[#17110E] text-[#F7F3EE] flex">
      <aside className="w-60 shrink-0 border-r border-white/10 p-5 hidden md:block sticky top-0 h-screen overflow-y-auto">
        <p className="font-serif text-xl mb-1">Inspire <span className="text-[#C5A059]">Admin</span></p>
        <p className="text-[10px] tracking-[.25em] uppercase text-cream/40 mb-8">Command Center</p>
        <nav className="space-y-0.5">
          {modules.map(([key, label]) => (
            <button key={key} onClick={() => setView(key)}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${view === key ? "bg-white/10 text-[#C5A059] border border-[#C5A059]/40" : "border border-transparent hover:bg-white/5"}`}>
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-8 pt-5 border-t border-white/10 space-y-2 text-xs">
          <Link href="/" className="block hover:text-gold">← View storefront</Link>
          <a onClick={async () => { await fetch("/api/admin/auth", { method: "DELETE" }); location.href = "/admin/login"; }} className="block hover:text-gold cursor-pointer">Log out</a>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-10 min-w-0 overflow-x-hidden">
        {/* Mobile module navigation pill selector */}
        <div className="md:hidden mb-6 flex overflow-x-auto gap-2 pb-2 no-scrollbar border-b border-white/10">
          {modules.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs transition-all ${
                view === key ? "bg-gold text-espresso font-semibold" : "glass text-cream/70"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h1 className="display text-3xl capitalize">{modules.find(m => m[0] === view)?.[1] || view}</h1>
          <div className="flex items-center gap-3">
            {["leads", "quotations", "orders"].includes(view) && (
              <a
                href={`/api/admin/export?type=${view}`}
                download
                className="btn btn-outline !py-1.5 !px-3 !text-[10px] tracking-wider uppercase text-gold border-gold/40"
              >
                Export CSV ↓
              </a>
            )}
            {msg && <span className="text-gold text-sm">{msg}</span>}
          </div>
        </div>
        {view === "overview" && <Overview stats={stats} />}
        {view === "meta" && <MetaModule flash={flash} />}
        {view === "regional" && <RegionalConfig flash={flash} />}
        {["orders", "quotations", "leads", "reviews", "tickets", "subscribers", "customers"].includes(view) && <Records model={view} flash={flash} special={view} />}
        {["coupons", "announcements", "products", "categories", "materials", "services", "projects", "testimonials", "social", "banners", "content"].includes(view) && <Crud model={view} flash={flash} />}
      </main>
    </div>
  );
}

/* ---------------- Overview ---------------- */
function Overview({ stats }) {
  if (!stats) return <p className="text-cream/50">Loading real metrics…</p>;
  const cards = [
    ["Total Sales (verified paid)", toAED(stats.totalSales)],
    ["Today's Sales", toAED(stats.todaySales)],
    ["This Month", toAED(stats.monthSales)],
    ["Total Orders", stats.totalOrders],
    ["Pending Orders", stats.pendingOrders],
    ["Unpaid Orders", stats.unpaidOrders],
    ["New Quotations", stats.newQuotes + " / " + stats.totalQuotes],
    ["Registered Customers", stats.customers],
    ["Products", stats.products + " (" + stats.activeProducts + " active)"],
    ["Leads", stats.leads],
    ["Subscribers", stats.subscribers],
    ["Orders / Customer", stats.conversion ?? "—"],
  ];
  return (
    <div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(([l, v]) => (
          <div key={l} className="glass rounded-2xl p-5">
            <p className="text-[10px] tracking-[.2em] uppercase text-cream/45 mb-2">{l}</p>
            <p className="font-serif text-2xl text-[#E8C995]">{v}</p>
          </div>
        ))}
      </div>
      <div className="glass rounded-2xl p-6 text-sm text-cream/60 max-w-2xl">
        <p className="eyebrow mb-3">Integration status</p>
        <ul className="space-y-1.5">
          <li>✓ Online card payments: <span className="text-champagne">not configured</span> — set PAYMENT_PROVIDER_KEY env to enable; until then card checkout is honestly disabled.</li>
          <li>✓ Bank transfer / COD / advance payments: verified manually in Orders &amp; Production.</li>
          <li>✓ WhatsApp: click-to-chat links live; Cloud API activates when credentials are configured.</li>
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Orders / Quotes / Leads (workflow views) ---------------- */
function Records({ model, flash, special }) {
  const [rows, setRows] = useState([]);
  const [sel, setSel] = useState(null);
  const [view, setView] = useState("table");

  const load = async () => {
    const r = await fetch(`/api/admin/${model}`);
    const j = await r.json();
    setRows((j.rows || []).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")));
  };
  useEffect(() => { load(); }, [model]);

  const update = async (id, data) => {
    const r = await fetch(`/api/admin/${model}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...data }) });
    if (r.ok) { flash("Updated ✓"); load(); } else flash("Update failed");
  };

  const verifyPayment = async (orderId, decision) => {
    const reference = decision === "paid" ? prompt("Transfer / receipt reference (optional):") || "" : "";
    const r = await fetch("/api/admin/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, decision, reference }) });
    if (r.ok) { flash(decision === "paid" ? "Payment verified — order marked paid" : "Payment marked " + decision); load(); }
  };

  if (model === "orders") {
    const byStage = Object.fromEntries(STAGES.map(s => [s, rows.filter(o => o.status === s)]));
    return view === "kanban" ? (
      <>
        <ViewToggle view={view} setView={setView} />
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map(s => (
            <div key={s} className="w-64 shrink-0">
              <p className="text-[10px] tracking-[.2em] uppercase text-cream/50 mb-3 capitalize">{s.replace(/-/g, " ")} ({byStage[s].length})</p>
              <div className="space-y-3">
                {byStage[s].map(o => (
                  <div key={o.id} className="glass rounded-xl p-4">
                    <button onClick={() => setSel(o)} className="text-left w-full">
                      <p className="text-gold text-sm">{o.number}</p>
                      <p className="text-xs text-cream/60">{o.name} · {toAED(o.total)}</p>
                      <p className={`text-[10px] uppercase tracking-widest mt-1 ${o.paymentStatus === "paid" ? "text-green-400/80" : "text-red-400/70"}`}>{o.paymentStatus}</p>
                    </button>
                    <select value={o.status} onChange={e => update(o.id, { status: e.target.value })} className="field !py-1.5 !text-xs mt-2">
                      {STAGES.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <OrderDetail sel={sel} setSel={setSel} update={update} verifyPayment={verifyPayment} flash={flash} />
      </>
    ) : (
      <>
        <ViewToggle view={view} setView={setView} />
        <div className="glass rounded-2xl overflow-x-auto">
          <table className="w-full text-sm min-w-[860px]">
            <thead><tr className="text-left text-[10px] tracking-[.2em] uppercase text-cream/40 border-b border-white/10">
              {["Order", "Customer", "Total", "Payment", "Status", "Stage"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}
            </tr></thead>
            <tbody>
              {rows.map(o => (
                <tr key={o.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-4 py-2.5"><button onClick={() => setSel(o)} className="text-gold hover:underline">{o.number}</button></td>
                  <td className="px-4 py-2.5">{o.name}<span className="block text-[10px] text-cream/40">{o.email}</span></td>
                  <td className="px-4 py-2.5">{toAED(o.total)}</td>
                  <td className={`px-4 py-2.5 uppercase text-[10px] tracking-widest ${o.paymentStatus === "paid" ? "text-green-400/80" : "text-red-400/70"}`}>{o.paymentStatus}</td>
                  <td className="px-4 py-2.5 capitalize text-xs">{o.status.replace(/-/g, " ")}</td>
                  <td className="px-4 py-2.5">
                    <select value={o.status} onChange={e => update(o.id, { status: e.target.value })} className="field !py-1.5 !text-xs">
                      {STAGES.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <OrderDetail sel={sel} setSel={setSel} update={update} verifyPayment={verifyPayment} flash={flash} />
      </>
    );
  }

  // quotations / leads / reviews / tickets / subscribers
  const cols = {
    quotations: ["ref", "name", "email", "productType", "estimate", "adminPrice", "status"],
    leads: ["kind", "name", "email", "phone", "regionCode", "city", "campaign", "source", "productInterest", "assignedTo", "status"],
    reviews: ["name", "rating", "comment", "verified", "approved"],
    tickets: ["name", "email", "subject", "status"],
    subscribers: ["email"],
    customers: ["name", "email", "phone"],
  }[model] || Object.keys(rows[0] || {}).filter(k => k !== "id").slice(0, 6);

  return (
    <div className="glass rounded-2xl overflow-x-auto">
      <table className="w-full text-sm min-w-[720px]">
        <thead><tr className="text-left text-[10px] tracking-[.2em] uppercase text-cream/40 border-b border-white/10">
          {cols.map(c => <th key={c} className="px-4 py-3">{c}</th>)}<th className="px-4 py-3 text-right">Actions</th>
        </tr></thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
              {cols.map(c => <td key={c} className="px-4 py-2.5 max-w-[200px] truncate">{typeof r[c] === "boolean" ? (r[c] ? "✓" : "—") : String(r[c] ?? "").slice(0, 60)}</td>)}
              <td className="px-4 py-2.5 text-right whitespace-nowrap">
                {model === "quotations" && (
                  <>
                    <button onClick={() => { const p = prompt("Admin final price (AED):", r.adminPrice || r.estimate || ""); if (p) update(r.id, { adminPrice: Number(p), status: "priced" }); }} className="text-gold hover:underline text-xs mr-3">Price</button>
                    <button onClick={() => update(r.id, { status: "converted" })} className="text-green-400/80 hover:underline text-xs mr-3">Convert</button>
                    <button onClick={() => update(r.id, { status: "rejected" })} className="text-red-400/70 hover:underline text-xs mr-3">Reject</button>
                  </>
                )}
                {model === "reviews" && (
                  <button onClick={() => update(r.id, { approved: !r.approved })} className={`hover:underline text-xs mr-3 ${r.approved ? "text-green-400/80" : "text-gold"}`}>{r.approved ? "Unpublish" : "Approve"}</button>
                )}
                {model === "leads" && <LeadStageSelect row={r} update={update} />}
                {model === "tickets" && (
                  <button onClick={() => { const rep = prompt("Reply to customer:"); if (rep) update(r.id, { reply: rep, status: "resolved" }); }} className="text-gold hover:underline text-xs mr-3">Reply</button>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="px-4 py-8 text-cream/50 text-center" colSpan={cols.length + 1}>No records yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

const LEAD_STAGES = ["new", "contacted", "qualified", "consultation", "quotation_sent", "negotiation", "won", "lost"];

function LeadStageSelect({ row, update }) {
  const assign = () => { const n = prompt("Assign to employee:", row.assignedTo || ""); if (n !== null) update(row.id, { assignedTo: n }); };
  const note = () => { const n = prompt("Follow-up note:"); if (n) fetch("/api/admin/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "note", leadId: row.id, stage: row.status, note: n }) }); };
  return (
    <span className="whitespace-nowrap">
      <select value={row.status} onChange={e => update(row.id, { status: e.target.value })} className="field !py-1 !text-[10px] !w-auto inline-block">
        {LEAD_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <button onClick={assign} className="text-gold hover:underline text-xs ml-2">Assign</button>
      <button onClick={note} className="text-champagne/70 hover:underline text-xs ml-2">Log</button>
    </span>
  );
}

function ViewToggle({ view, setView }) {
  return (
    <div className="flex gap-2 mb-5">
      {["table", "kanban"].map(v => <button key={v} onClick={() => setView(v)} className={`glass rounded-full px-4 py-1.5 text-[10px] tracking-[.2em] uppercase ${view === v ? "text-gold border-gold/60" : ""}`}>{v}</button>)}
    </div>
  );
}

function OrderDetail({ sel, setSel, update, verifyPayment, flash }) {
  const [detail, setDetail] = useState(null);
  useEffect(() => {
    if (!sel) return setDetail(null);
    fetch("/api/track?number=" + sel.number).then(r => r.json()).then(j => setDetail(j.order || null));
  }, [sel]);
  if (!sel) return null;
  const d = detail || sel;
  const stageIdx = STAGES.indexOf(sel.status);
  return (
    <div className="fixed inset-0 z-[80] flex justify-end" onClick={() => setSel(null)}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative h-full w-full max-w-lg bg-[#241912] border-l border-white/15 overflow-y-auto p-8" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-serif text-2xl text-gold">{sel.number}</h2>
          <button onClick={() => setSel(null)} className="text-xl hover:text-gold">×</button>
        </div>
        <div className="glass rounded-2xl p-5 mb-5 text-sm space-y-1.5">
          <p><span className="text-cream/45">Customer:</span> {sel.name} · {sel.email} · {sel.phone}</p>
          <p><span className="text-cream/45">Address:</span> {sel.address}, {sel.city} {sel.emirate}</p>
          <p><span className="text-cream/45">Payment:</span> {sel.paymentMethod} · <span className={sel.paymentStatus === "paid" ? "text-green-400/80" : "text-red-400/70"}>{sel.paymentStatus}</span></p>
          <p><span className="text-cream/45">Total:</span> <span className="text-gold">{toAED(sel.total)}</span> {sel.discount > 0 && <span className="text-cream/45">(−{toAED(sel.discount)} {sel.couponCode})</span>}</p>
          {sel.notes && <p><span className="text-cream/45">Notes:</span> {sel.notes}</p>}
        </div>
        {d?.items && (
          <div className="glass rounded-2xl p-5 mb-5 text-sm">
            <p className="eyebrow mb-3">Items</p>
            {d.items.map((it, i) => <p key={i} className="flex justify-between"><span>{it.qty}× {it.name}</span><span>{toAED(it.price * it.qty)}</span></p>)}
          </div>
        )}
        {d?.production?.updates?.length > 0 && (
          <div className="glass rounded-2xl p-5 mb-5 text-sm">
            <p className="eyebrow mb-3">Production log</p>
            {d.production.updates.map((u, i) => <p key={i} className="text-cream/65"><span className="capitalize text-champagne">{u.stage}</span> — {u.note || "updated"} <span className="text-[10px] text-cream/40">{new Date(u.at).toLocaleDateString()}</span></p>)}
          </div>
        )}
        <div className="glass rounded-2xl p-5 mb-5">
          <p className="eyebrow mb-3">Verify payment (bank / COD / advance)</p>
          <div className="flex gap-2">
            <button onClick={() => verifyPayment(sel.id, "paid")} className="btn btn-gold !py-2 !px-4 !text-[10px]">Mark Paid (verified)</button>
            <button onClick={() => verifyPayment(sel.id, "refund")} className="btn btn-outline !py-2 !px-4 !text-[10px]">Record Refund</button>
          </div>
        </div>
        <div>
          <p className="eyebrow mb-2">Internal notes</p>
          <textarea className="field" rows={3} defaultValue={sel.adminNotes} onBlur={e => update(sel.id, { adminNotes: e.target.value })} />
          <p className="text-[10px] text-cream/40 mt-1">Notes save when you click away.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Regional business configuration ---------------- */
function RegionalConfig({ flash }) {
  const [regions, setRegions] = useState([]);
  const [zones, setZones] = useState([]);
  const [pages, setPages] = useState([]);
  const [edit, setEdit] = useState(null); // { kind, row }

  const load = async () => {
    // Regions/zones/landing pages read through the generic admin API where exposed
    const [r, o, p] = await Promise.all([
      fetch("/api/admin/regional-config").then(x => x.json()).catch(() => ({})),
      fetch("/api/admin/delivery-zones").then(x => x.json()).catch(() => ({})),
      fetch("/api/admin/landing-pages").then(x => x.json()).catch(() => ({})),
    ]);
    setRegions(r.rows || []); setZones(o.rows || []); setPages(p.rows || []);
  };
  useEffect(() => { load(); }, []);

  const kinds = [
    ["region", "Markets", regions, ["code", "name", "currency", "exchangeRate", "vatPercent", "whatsapp", "phone", "email", "languages", "rtlSupport", "active"]],
    ["zone", "Delivery zones", zones, ["regionCode", "city", "charge", "etaDays", "active"]],
    ["landingPage", "Landing pages", pages, ["slug", "regionCode", "title", "subtitle", "heroImage", "seoTitle", "seoDesc", "active"]],
  ];

  const save = async () => {
    const r = await fetch(`/api/admin/${edit.kind === "region" ? "regional-config" : edit.kind === "zone" ? "delivery-zones" : "landing-pages"}`, {
      method: edit.row.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(edit.row),
    });
    flash(r.ok ? "Saved ✓" : "Save failed"); if (r.ok) { setEdit(null); load(); }
  };
  const del = async (kind, id) => { if (!confirm("Delete?")) return; await fetch(`/api/admin/${kind === "region" ? "regional-config" : kind === "zone" ? "delivery-zones" : "landing-pages"}?id=${id}`, { method: "DELETE" }); load(); };

  return (
    <div className="space-y-8">
      <div className="glass rounded-2xl p-5 text-xs text-cream/60">
        The business operates from the UAE; development is remote. Every market, currency, VAT rule, delivery zone and landing page is configured here — nothing is hardcoded to the developer's location.
      </div>
      {kinds.map(([kind, label, rows, fields]) => (
        <div key={kind}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-xl">{label}</h2>
            <button onClick={() => setEdit({ kind, row: {} })} className="btn btn-gold !py-2 !px-5 !text-[10px]">+ New</button>
          </div>
          <div className="glass rounded-2xl overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead><tr className="text-left text-[10px] tracking-[.2em] uppercase text-cream/40 border-b border-white/10">
                {fields.map(f2 => <th key={f2} className="px-4 py-3">{f2}</th>)}<th className="px-4 py-3 text-right">Actions</th>
              </tr></thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.id} className="border-b border-white/5 hover:bg-white/5">
                    {fields.map(f2 => <td key={f2} className="px-4 py-2.5 max-w-[220px] truncate">{typeof row[f2] === "boolean" ? (row[f2] ? "✓" : "—") : String(row[f2] ?? "").slice(0, 50)}</td>)}
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <button onClick={() => setEdit({ kind, row: { ...row } })} className="text-gold hover:underline text-xs mr-3">Edit</button>
                      <button onClick={() => del(kind, row.id)} className="text-red-400/70 hover:text-red-400 text-xs">Delete</button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={fields.length + 1} className="px-4 py-6 text-cream/50 text-center">None configured yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      {edit && (
        <div className="fixed inset-0 z-[80] flex justify-end" onClick={() => setEdit(null)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative h-full w-full max-w-lg bg-[#241912] border-l border-white/15 overflow-y-auto p-8" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-serif text-2xl">{edit.row.id ? "Edit" : "New"} — {edit.kind}</h2>
              <button onClick={() => setEdit(null)} className="text-xl hover:text-gold">×</button>
            </div>
            <div className="space-y-4">
              {kinds.find(k => k[0] === edit.kind)[3].filter(f2 => f2 !== "id").map(f2 => (
                <div key={f2}>
                  <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">{f2}</label>
                  {typeof edit.row[f2] === "boolean" || ["active", "rtlSupport"].includes(f2) ? (
                    <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={!!edit.row[f2]} onChange={e => setEdit({ ...edit, row: { ...edit.row, [f2]: e.target.checked } })} /> {f2}</label>
                  ) : (
                    <input className="field" type={["exchangeRate", "vatPercent", "charge", "etaDays"].includes(f2) ? "number" : "text"} value={edit.row[f2] ?? ""} onChange={e => setEdit({ ...edit, row: { ...edit.row, [f2]: e.target.value } })} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={save} className="btn btn-gold flex-1">Save</button>
              <button onClick={() => setEdit(null)} className="btn btn-outline">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
const FIELDS = {
  products: ["name", "slug", "sku", "category", "price", "compareAt", "description", "image", "gallery", "material", "featured", "bestSeller", "newArrival", "active"],
  categories: ["name", "slug", "icon", "image", "sortOrder"],
  banners: ["slot", "style", "title", "subtitle", "discount", "ctaText", "ctaHref", "image", "video", "visible", "sortOrder"],
  services: ["title", "desc", "icon", "visible", "sortOrder"],
  testimonials: ["name", "location", "quote", "rating", "visible"],
  projects: ["title", "location", "desc", "image", "beforeImg", "afterImg", "visible", "sortOrder"],
  social: ["platform", "kind", "image", "caption", "link", "visible", "sortOrder"],
  coupons: ["code", "type", "value", "minOrder", "maxDiscount", "firstOrderOnly", "usageLimit", "expiresAt", "active"],
  materials: ["name", "slug", "desc", "image", "pricePerSqft", "available", "sortOrder"],
  announcements: ["text", "ctaText", "ctaHref", "countdown", "endsAt", "active", "sortOrder"],
  content: ["key", "value"],
};
const BOOLS = ["featured", "bestSeller", "newArrival", "active", "visible", "firstOrderOnly", "countdown", "available"];
const LONGS = ["description", "gallery", "quote", "value", "caption", "desc"];

function Crud({ model, flash }) {
  const [rows, setRows] = useState([]);
  const [edit, setEdit] = useState(null);
  const fields = FIELDS[model];

  const load = async () => {
    const r = await fetch(`/api/admin/${model}`);
    setRows((await r.json()).rows || []);
  };
  useEffect(() => { load(); }, [model]);

  const save = async () => {
    const r = await fetch(`/api/admin/${model}`, {
      method: edit.__new ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(edit),
    });
    if (r.ok) { flash("Saved ✓"); setEdit(null); load(); } else flash("Save failed — check fields");
  };
  const del = async (id) => { if (!confirm("Delete?")) return; await fetch(`/api/admin/${model}?id=${id}`, { method: "DELETE" }); load(); };
  const dup = async (row) => {
    const { id, createdAt, ...rest } = row;
    if (rest.slug) rest.slug = rest.slug + "-copy-" + Math.floor(Math.random() * 900 + 100);
    if (rest.sku) rest.sku = rest.sku + "-C";
    if (rest.code) rest.code = rest.code + Math.floor(Math.random() * 90 + 10);
    await fetch(`/api/admin/${model}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rest) });
    load(); flash("Duplicated ✓");
  };

  return (
    <div>
      {model !== "content" && (
        <button onClick={() => setEdit({ __new: true })} className="btn btn-gold !py-2 !px-5 !text-[10px] mb-5">+ New</button>
      )}
      <div className="glass rounded-2xl overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead><tr className="text-left text-[10px] tracking-[.2em] uppercase text-cream/40 border-b border-white/10">
            {fields.map(f => <th key={f} className="px-4 py-3">{f}</th>)}<th className="px-4 py-3 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} className="border-b border-white/5 hover:bg-white/5">
                {fields.map(f => <td key={f} className="px-4 py-2.5 max-w-[200px] truncate">{BOOLS.includes(f) ? (row[f] ? "✓" : "—") : String(row[f] ?? "").slice(0, 55)}</td>)}
                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                  <button onClick={() => setEdit({ ...row })} className="text-gold hover:underline text-xs mr-3">Edit</button>
                  {["products", "banners", "coupons", "projects", "announcements"].includes(model) && <button onClick={() => dup(row)} className="text-champagne/70 hover:underline text-xs mr-3">Duplicate</button>}
                  {model !== "content" && <button onClick={() => del(row.id)} className="text-red-400/70 hover:text-red-400 text-xs">Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {edit && (
        <div className="fixed inset-0 z-[80] flex justify-end" onClick={() => setEdit(null)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative h-full w-full max-w-lg bg-[#241912] border-l border-white/15 overflow-y-auto p-8" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-serif text-2xl">{edit.__new ? "New" : "Edit"} — {model.slice(0, -1)}</h2>
              <button onClick={() => setEdit(null)} className="text-xl hover:text-gold">×</button>
            </div>
            <div className="space-y-4">
              {fields.filter(f => f !== "id").map(f => (
                <div key={f}>
                  <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1.5">{f}</label>
                  {BOOLS.includes(f) ? (
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={!!edit[f]} onChange={e => setEdit({ ...edit, [f]: e.target.checked })} /> {f}
                    </label>
                  ) : LONGS.includes(f) ? (
                    <textarea rows={3} className="field" value={edit[f] ?? ""} onChange={e => setEdit({ ...edit, [f]: e.target.value })} />
                  ) : (
                    <input className="field" type={["price", "compareAt", "rating", "sortOrder", "total", "value", "minOrder", "maxDiscount", "usageLimit", "pricePerSqft"].includes(f) ? "number" : f === "expiresAt" || f === "endsAt" ? "datetime-local" : "text"}
                      value={edit[f] ?? ""} onChange={e => setEdit({ ...edit, [f]: e.target.value })} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={save} className="btn btn-gold flex-1">Save</button>
              <button onClick={() => setEdit(null)} className="btn btn-outline">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
