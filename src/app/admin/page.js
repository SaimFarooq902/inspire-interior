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
  const [adminUser, setAdminUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not verify admin access");
        if (active) {
          setAdminUser(result.user);
          if (result.user.role === "staff") setView("orders");
        }
      })
      .catch(error => {
        if (active) setAuthError(error.message);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authReady || adminUser?.role !== "super") return;
    let active = true;
    const loadStats = async () => {
      try {
        const response = await fetch("/api/admin/stats", { cache: "no-store" });
        if (!response.ok) throw new Error(`Could not load dashboard metrics (${response.status})`);
        const result = await response.json();
        if (active) {
          setStats(result);
          setStatsError("");
        }
      } catch (error) {
        if (active) setStatsError(error.message);
      }
    };
    loadStats();
    const timer = setInterval(loadStats, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [adminUser, authReady]);
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };

  const allModules = [
    ["overview", "Overview"], ["operations", "Live Operations"], ["orders", "Orders & Production"], ["quotations", "Quotations"],
    ["leads", "Leads & CRM"], ["meta", "Meta Marketing"], ["regional", "Regional Config"], ["coupons", "Coupons"], ["announcements", "Announcements"],
    ["banners", "Banners"], ["reviews", "Reviews"], ["subscribers", "Subscribers"],
    ["products", "Products"], ["categories", "Categories"], ["materials", "Materials"],
    ["services", "Services"], ["projects", "Projects"], ["testimonials", "Testimonials"],
    ["social", "Social Posts"], ["tickets", "Support Tickets"], ["content", "Site Content"],
    ["team", "Staff Access"], ["backup", "Backup & Restore"],
  ];
  const modules = adminUser?.role === "staff"
    ? [["orders", "Orders & Production"], ["customers", "Customers"], ["leads", "Leads & CRM"]]
    : allModules;

  if (!authReady) {
    return <main className="min-h-screen bg-[#17110E] text-cream p-8">Verifying admin access…</main>;
  }
  if (authError || !adminUser) {
    return <main className="min-h-screen bg-[#17110E] text-cream p-8"><p role="alert" className="text-red-300">{authError || "Admin session is unavailable."}</p></main>;
  }

  return (
    <div className="admin-page min-h-screen bg-[#17110E] text-[#F7F3EE] flex">
      <aside className="admin-page__sidebar w-60 shrink-0 border-r border-white/10 p-5 hidden md:block sticky top-0 h-screen overflow-y-auto">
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

      <main className="admin-page__main flex-1 p-4 sm:p-6 lg:p-10 min-w-0 overflow-x-hidden">
        {/* Mobile module navigation pill selector */}
        <div className="admin-page__mobile-nav md:hidden mb-6 flex overflow-x-auto gap-2 pb-2 no-scrollbar border-b border-white/10">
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

        <div className="admin-page__header flex flex-wrap items-center justify-between gap-4 mb-8">
          <h1 className="display text-3xl capitalize">{modules.find(m => m[0] === view)?.[1] || view}</h1>
          <div className="flex items-center gap-3">
            <Link href="/admin/password" className="text-xs text-cream/60 hover:text-gold">Change password</Link>
            {adminUser.role === "super" && ["leads", "quotations", "orders"].includes(view) && (
              <a
                href={`/api/admin/export?type=${view}`}
                download
                className="btn btn-outline !py-1.5 !px-3 !text-[10px] tracking-wider uppercase text-gold border-gold/40"
              >
                Export CSV ↓
              </a>
            )}
            <span className="text-xs text-cream/45">{adminUser.username} · {adminUser.role}</span>
            {msg && <span className="text-gold text-sm">{msg}</span>}
          </div>
        </div>
        {view === "overview" && <Overview stats={stats} error={statsError} />}
        {view === "operations" && <OperationsPanel flash={flash} />}
        {view === "meta" && <MetaModule flash={flash} />}
        {view === "team" && <StaffPanel flash={flash} />}
        {view === "backup" && <BackupPanel flash={flash} />}
        {view === "regional" && <RegionalConfig flash={flash} />}
        {["orders", "quotations", "leads", "reviews", "tickets", "subscribers", "customers"].includes(view) && <Records model={view} flash={flash} special={view} isStaff={adminUser.role === "staff"} />}
        {["coupons", "announcements", "products", "categories", "materials", "services", "projects", "testimonials", "social", "banners", "content"].includes(view) && <Crud model={view} flash={flash} />}
      </main>
    </div>
  );
}

/* ---------------- Overview ---------------- */
function Overview({ stats, error }) {
  if (error && !stats) return <p role="alert" className="text-red-300">{error}</p>;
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
      {error && <p role="alert" className="mb-4 text-sm text-red-300">{error} — showing the most recently loaded metrics.</p>}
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
function Records({ model, flash, special, isStaff = false }) {
  const [rows, setRows] = useState([]);
  const [sel, setSel] = useState(null);
  const [customerTimeline, setCustomerTimeline] = useState(null);
  const [customerMessage, setCustomerMessage] = useState({ title: "", message: "", busy: false });
  const [search, setSearch] = useState("");
  const [view, setView] = useState("table");

  const load = async () => {
    const r = await fetch(`/api/admin/${model}`, { cache: "no-store" });
    const j = await r.json();
    setRows((j.rows || []).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")));
  };
  useEffect(() => {
    load();
    if (!["orders", "customers", "leads", "quotations"].includes(model)) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 15000);
    return () => clearInterval(timer);
  }, [model]);

  const update = async (id, data) => {
    const r = await fetch(`/api/admin/${model}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...data }) });
    if (r.ok) { flash("Updated ✓"); load(); } else flash("Update failed");
  };

  const showCustomerTimeline = async (id) => {
    const response = await fetch(`/api/admin/customers/${id}/timeline`);
    if (!response.ok) {
      flash("Could not load customer history");
      return;
    }
    const result = await response.json();
    setCustomerTimeline(result.customer);
    setCustomerMessage({ title: "", message: "", busy: false });
  };

  const sendCustomerMessage = async (event) => {
    event.preventDefault();
    if (!customerTimeline || customerMessage.busy) return;
    setCustomerMessage(state => ({ ...state, busy: true }));
    try {
      const response = await fetch("/api/admin/customer-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customerTimeline.id,
          title: customerMessage.title,
          message: customerMessage.message,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not send message");
      flash("Customer notification sent");
      setCustomerMessage({ title: "", message: "", busy: false });
    } catch (error) {
      flash(error.message);
      setCustomerMessage(state => ({ ...state, busy: false }));
    }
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
        <OrderDetail sel={sel} setSel={setSel} update={update} verifyPayment={verifyPayment} flash={flash} isStaff={isStaff} />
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
        <OrderDetail sel={sel} setSel={setSel} update={update} verifyPayment={verifyPayment} flash={flash} isStaff={isStaff} />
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
  const visibleRows = rows.filter(row => !search.trim() || Object.values(row)
    .filter(value => value !== null && typeof value !== "object")
    .join(" ")
    .toLowerCase()
    .includes(search.trim().toLowerCase()));

  return (
    <>
      <label className="block mb-4">
        <span className="sr-only">Search {model}</span>
        <input className="field max-w-xl" value={search} onChange={event => setSearch(event.target.value)} placeholder={`Search ${model} by name, email, order…`} />
      </label>
      <div className="glass rounded-2xl overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
        <thead><tr className="text-left text-[10px] tracking-[.2em] uppercase text-cream/40 border-b border-white/10">
          {cols.map(c => <th key={c} className="px-4 py-3">{c}</th>)}<th className="px-4 py-3 text-right">Actions</th>
        </tr></thead>
        <tbody>
          {visibleRows.map(r => (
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
                {model === "leads" && <LeadStageSelect row={r} update={update} isStaff={isStaff} />}
                {model === "tickets" && (
                  <button onClick={() => { const rep = prompt("Reply to customer:"); if (rep) update(r.id, { reply: rep, status: "resolved" }); }} className="text-gold hover:underline text-xs mr-3">Reply</button>
                )}
                {model === "customers" && (
                  <button onClick={() => showCustomerTimeline(r.id)} className="text-gold hover:underline text-xs">Timeline</button>
                )}
              </td>
            </tr>
          ))}
          {visibleRows.length === 0 && <tr><td className="px-4 py-8 text-cream/50 text-center" colSpan={cols.length + 1}>{rows.length ? "No matching records." : "No records yet."}</td></tr>}
        </tbody>
        </table>
      </div>
      {customerTimeline && (
        <div className="fixed inset-0 z-[80] flex justify-end" onClick={() => setCustomerTimeline(null)}>
          <div className="absolute inset-0 bg-black/60" />
          <section className="relative h-full w-full max-w-lg bg-[#241912] border-l border-white/15 overflow-y-auto p-6 sm:p-8" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="font-serif text-2xl text-gold">{customerTimeline.name}</h2>
                <p className="text-sm text-cream/55">{customerTimeline.email} · {customerTimeline.phone || "No phone"}</p>
                <p className="text-xs text-cream/40 mt-1">Customer since {new Date(customerTimeline.createdAt).toLocaleDateString()}</p>
              </div>
              <button onClick={() => setCustomerTimeline(null)} aria-label="Close customer timeline" className="text-xl">×</button>
            </div>
            {[
              ["Orders", customerTimeline.orders, row => `${row.number} · ${toAED(row.total)} · ${row.status} / ${row.paymentStatus}`],
              ["Bookings & inquiries", customerTimeline.inquiries, row => `${row.kind} · ${row.status} · ${row.message || "—"}`],
              ["Quotations", customerTimeline.quotes, row => `${row.ref} · ${row.productType} · ${row.status}`],
              ["Reviews", customerTimeline.reviews, row => `${row.rating}/5 · ${row.comment || "No comment"}`],
              ["Support history", customerTimeline.tickets, row => `${row.subject} · ${row.status}`],
            ].map(([label, events, summary]) => (
              <div key={label} className="glass rounded-xl p-4 mb-4">
                <h3 className="eyebrow mb-3">{label}</h3>
                {events.map(row => (
                  <div key={row.id} className="text-sm border-t border-white/5 py-2">
                    <p>{summary(row)}</p>
                    <p className="text-[10px] text-cream/40">{new Date(row.createdAt).toLocaleString()}</p>
                  </div>
                ))}
                {!events.length && <p className="text-xs text-cream/45">No history recorded.</p>}
              </div>
            ))}
            <form onSubmit={sendCustomerMessage} className="glass rounded-xl p-4 mb-4 space-y-3">
              <h3 className="eyebrow">Send customer notification</h3>
              <input required maxLength={120} className="field" placeholder="Notification title" value={customerMessage.title} onChange={event => setCustomerMessage(state => ({ ...state, title: event.target.value }))} />
              <textarea required maxLength={2000} rows={3} className="field" placeholder="Write an order update or message" value={customerMessage.message} onChange={event => setCustomerMessage(state => ({ ...state, message: event.target.value }))} />
              <button disabled={customerMessage.busy} className="btn btn-gold !py-2 !px-4 text-xs">{customerMessage.busy ? "Sending…" : "Send notification"}</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

const LEAD_STAGES = ["new", "contacted", "qualified", "consultation", "quotation_sent", "negotiation", "won", "lost"];

function LeadStageSelect({ row, update, isStaff }) {
  const assign = () => { const n = prompt("Assign to employee:", row.assignedTo || ""); if (n !== null) update(row.id, { assignedTo: n }); };
  const note = () => { const n = prompt("Follow-up note:"); if (n) fetch("/api/admin/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "note", leadId: row.id, stage: row.status, note: n }) }); };
  return (
    <span className="whitespace-nowrap">
      <select value={row.status} onChange={e => update(row.id, { status: e.target.value })} className="field !py-1 !text-[10px] !w-auto inline-block">
        {LEAD_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      {!isStaff && <button onClick={assign} className="text-gold hover:underline text-xs ml-2">Assign</button>}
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

function OrderDetail({ sel, setSel, update, verifyPayment, flash, isStaff }) {
  const [detail, setDetail] = useState(null);
  useEffect(() => {
    setDetail(sel || null);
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
        {!isStaff && (
          <div className="glass rounded-2xl p-5 mb-5">
          <p className="eyebrow mb-3">Verify payment (bank / COD / advance)</p>
          <div className="flex gap-2">
            <button onClick={() => verifyPayment(sel.id, "paid")} className="btn btn-gold !py-2 !px-4 !text-[10px]">Mark Paid (verified)</button>
            <button onClick={() => verifyPayment(sel.id, "refund")} className="btn btn-outline !py-2 !px-4 !text-[10px]">Record Refund</button>
          </div>
          </div>
        )}
        <div>
          <p className="eyebrow mb-2">Internal notes</p>
          <textarea className="field" rows={3} defaultValue={sel.adminNotes} onBlur={e => update(sel.id, { adminNotes: e.target.value })} />
          <p className="text-[10px] text-cream/40 mt-1">Notes save when you click away.</p>
        </div>
      </div>
    </div>
  );
}

function OperationsPanel({ flash }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const response = await fetch("/api/admin/operations", { cache: "no-store" });
      if (!response.ok) throw new Error(`Operations request failed (${response.status})`);
      setData(await response.json());
      setError("");
    } catch (err) {
      setError(err.message || "Could not load live operations");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);

  const markRead = async (id) => {
    const response = await fetch("/api/admin/operations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : { action: "read_all" }),
    });
    if (!response.ok) {
      flash("Could not update notification");
      return;
    }
    await load();
  };

  const setMaintenance = async (enabled) => {
    const response = await fetch("/api/admin/operations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "maintenance", enabled }),
    });
    if (!response.ok) {
      flash("Could not change maintenance mode");
      return;
    }
    flash(`Maintenance mode ${enabled ? "enabled" : "disabled"}`);
    await load();
  };

  const exportRevenue = () => {
    const rows = [["Date", "Paid revenue (AED)"], ...(data?.revenueByDay || []).map(({ day, revenue }) => [day, revenue])];
    const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `revenue-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (error && !data) return <p role="alert" className="text-red-300">{error}</p>;
  if (!data) return <p className="text-cream/50">Loading live business records…</p>;

  const cards = [
    ["Active visitors · 5 min", data.activeVisitors],
    ["Unique visitors · 30 days", data.visitors],
    ["Paid revenue · today", toAED(data.revenueSummary.today)],
    ["Paid revenue · 7 days", toAED(data.revenueSummary.week)],
    ["Paid revenue · month", toAED(data.revenueSummary.month)],
    ["Abandoned carts · 1+ hour", data.abandonedCarts.length],
    ["Low / out of stock", data.lowStock.length],
    ["Failed payments", data.failedPayments.length],
    ["Unread alerts", data.unreadNotifications],
  ];
  const visitorTotal = data.visitorTrend.reduce((sum, point) => sum + point.visitors, 0);

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="text-sm text-red-300">{error} — showing the most recently loaded records.</p>}
      <div className="glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl">Website maintenance mode</h2>
          <p className="text-xs text-cream/50 mt-1">Status: {data.maintenanceMode ? "Enabled" : "Disabled"}</p>
        </div>
        <button onClick={() => setMaintenance(!data.maintenanceMode)} className={`btn ${data.maintenanceMode ? "btn-outline" : "btn-gold"} !py-2 !px-4 text-xs`}>
          {data.maintenanceMode ? "Disable maintenance" : "Enable maintenance"}
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {cards.map(([label, value]) => (
          <div key={label} className="glass rounded-2xl p-4">
            <p className="text-[10px] tracking-[.15em] uppercase text-cream/45">{label}</p>
            <p className="font-serif text-2xl text-[#E8C995] mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-serif text-xl">Business alerts</h2>
          <button onClick={() => markRead()} className="text-xs text-gold hover:underline">Mark all read</button>
        </div>
        <div className="space-y-2">
          {data.notifications.map((notice) => (
            <div key={notice.id} className={`flex justify-between gap-4 rounded-lg p-3 ${notice.readAt ? "bg-white/[.02]" : "bg-gold/10"}`}>
              <div>
                <p className="text-sm">{notice.title}</p>
                <p className="text-xs text-cream/55">{notice.detail} · {new Date(notice.createdAt).toLocaleString()}</p>
              </div>
              {!notice.readAt && <button onClick={() => markRead(notice.id)} className="text-xs text-gold shrink-0">Mark read</button>}
            </div>
          ))}
          {!data.notifications.length && <p className="text-sm text-cream/45">No notifications yet.</p>}
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl">Paid revenue · 30 days</h2>
            <button onClick={exportRevenue} className="text-xs text-gold hover:underline">Export CSV</button>
          </div>
          {data.revenueByDay.length
            ? <AreaChart label="Paid revenue in AED by day" points={data.revenueByDay.map(({ day, revenue }) => ({ day, value: revenue }))} format={toAED} />
            : <p className="text-sm text-cream/45">No paid orders during this period.</p>}
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Unique visits · 30 days</h2>
          {visitorTotal
            ? <AreaChart label="Unique daily website sessions" points={data.visitorTrend.map(({ day, visitors }) => ({ day, value: visitors }))} />
            : <p className="text-sm text-cream/45">No page activity recorded yet.</p>}
        </div>

        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Low stock</h2>
          <div className="max-h-64 overflow-y-auto space-y-2 text-sm">
            {data.lowStock.map((product) => (
              <div key={product.id} className="flex justify-between border-b border-white/5 pb-2">
                <span>{product.name}<span className="block text-xs text-cream/40">{product.sku}</span></span>
                <span className={product.stockQuantity === 0 ? "text-red-300" : "text-amber-200"}>{product.stockQuantity} left</span>
              </div>
            ))}
            {!data.lowStock.length && <p className="text-cream/45">No products currently below their configured threshold.</p>}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Abandoned carts</h2>
          <p className="text-xs text-cream/45 mb-3">Anonymous cart summaries with no activity for at least one hour.</p>
          <div className="max-h-64 overflow-y-auto space-y-3">
            {data.abandonedCarts.map((cart, index) => (
              <div key={`${cart.lastActivity}-${index}`} className="text-sm border-b border-white/5 pb-2">
                <p>{cart.items} item(s) · {toAED(cart.value)}</p>
                <p className="text-xs text-cream/50">{cart.products.join(", ")}</p>
              </div>
            ))}
            {!data.abandonedCarts.length && <p className="text-sm text-cream/45">No abandoned carts found.</p>}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Failed payments</h2>
          <div className="max-h-64 overflow-y-auto space-y-3">
            {data.failedPayments.map((payment) => (
              <div key={payment.id} className="text-sm border-b border-white/5 pb-2">
                <p className="text-red-200">{payment.order.number} · {toAED(payment.amount)}</p>
                <p className="text-xs text-cream/50">{payment.method} · {payment.order.name} · {new Date(payment.createdAt).toLocaleString()}</p>
              </div>
            ))}
            {!data.failedPayments.length && <p className="text-sm text-cream/45">No failed payments recorded.</p>}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Top pages</h2>
          <CountBars rows={data.topPages.map(row => ({ label: row.path, value: row.count }))} />
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Traffic sources</h2>
          <CountBars rows={data.trafficSources.map(row => ({ label: row.source, value: row.count }))} />
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Devices</h2>
          <CountBars rows={data.deviceBreakdown.map(row => ({ label: row.device, value: row.count }))} />
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="font-serif text-xl mb-4">Activity funnel</h2>
          <CountBars rows={data.conversionFunnel.map(row => ({ label: row.kind.replace(/_/g, " "), value: row.count }))} />
        </div>
      </div>
      {data.analyticsSampled && <p className="text-xs text-amber-200/80">Traffic breakdown is based on the latest 10,000 recorded events in the selected period.</p>}

      <div className="glass rounded-2xl p-5">
        <h2 className="font-serif text-xl mb-4">Recent live activity</h2>
        <div className="max-h-72 overflow-y-auto space-y-2">
          {data.siteEvents.map((event) => (
            <div key={event.id} className="flex flex-wrap justify-between gap-x-4 text-sm border-b border-white/5 pb-2">
              <span><span className="text-gold capitalize">{event.kind.replace(/_/g, " ")}</span> · {event.path || "/"}</span>
              <span className="text-xs text-cream/45">{event.source || "Direct"} · {event.device} · {new Date(event.createdAt).toLocaleTimeString()}</span>
            </div>
          ))}
          {!data.siteEvents.length && <p className="text-sm text-cream/45">No tracked visitor activity yet.</p>}
        </div>
      </div>

      <div className="glass rounded-2xl p-5">
        <h2 className="font-serif text-xl mb-4">Admin audit history</h2>
        <div className="max-h-64 overflow-y-auto space-y-2">
          {data.activity.map((item) => (
            <div key={item.id} className="flex justify-between gap-4 text-sm border-b border-white/5 pb-2">
              <span>{item.action} · {item.detail || "—"}</span>
              <span className="text-xs text-cream/45">{item.actor} · {new Date(item.createdAt).toLocaleString()}</span>
            </div>
          ))}
          {!data.activity.length && <p className="text-sm text-cream/45">No audit records yet.</p>}
        </div>
      </div>
    </div>
  );
}

function AreaChart({ label, points, format = value => String(value) }) {
  const max = Math.max(1, ...points.map(point => point.value));
  const coords = points.map((point, index) => ({
    ...point,
    x: points.length < 2 ? 320 : 20 + (index / (points.length - 1)) * 600,
    y: 145 - (point.value / max) * 112,
  }));
  const line = coords.map(point => `${point.x},${point.y}`).join(" ");
  const area = coords.length ? `M ${coords[0].x},155 L ${coords.map(point => `${point.x},${point.y}`).join(" L ")} L ${coords[coords.length - 1].x},155 Z` : "";

  return (
    <div className="w-full min-w-0">
      <svg viewBox="0 0 640 180" role="img" aria-label={label} className="admin-area-chart w-full">
        <defs>
          <linearGradient id="adminChartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#C5A059" stopOpacity=".4" />
            <stop offset="100%" stopColor="#C5A059" stopOpacity=".02" />
          </linearGradient>
        </defs>
        <path d="M 20 155 H 620" stroke="rgba(255,255,255,.14)" strokeWidth="1" />
        {area && <path d={area} fill="url(#adminChartFill)" />}
        {coords.length > 1 && <polyline points={line} fill="none" stroke="#E8C995" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
        {coords.length === 1 && <circle cx={coords[0].x} cy={coords[0].y} r="5" fill="#E8C995" />}
        {coords.filter((_, index) => index === 0 || index === coords.length - 1 || index % Math.ceil(coords.length / 5) === 0).map(point => (
          <g key={point.day}>
            <circle cx={point.x} cy={point.y} r="3" fill="#E8C995"><title>{point.day}: {format(point.value)}</title></circle>
            <text x={point.x} y="174" textAnchor={point.x < 40 ? "start" : point.x > 600 ? "end" : "middle"} fill="rgba(250,243,235,.55)" fontSize="10">{point.day.slice(5)}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function CountBars({ rows }) {
  const max = Math.max(1, ...rows.map(row => row.value));
  if (!rows.length) return <p className="text-sm text-cream/45">No activity recorded yet.</p>;
  return (
    <div className="space-y-3">
      {rows.map(row => (
        <div key={row.label} className="min-w-0">
          <div className="mb-1 flex justify-between gap-3 text-xs">
            <span className="truncate text-cream/70">{row.label}</span><span>{row.value}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-[#9E693F] to-[#E8C995]" style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }} />
          </div>
        </div>
      ))}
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
  products: ["name", "slug", "sku", "category", "price", "compareAt", "description", "image", "gallery", "material", "trackInventory", "stockQuantity", "lowStockThreshold", "featured", "bestSeller", "newArrival", "active"],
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
const BOOLS = ["featured", "bestSeller", "newArrival", "active", "visible", "firstOrderOnly", "countdown", "available", "trackInventory"];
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
                    <input className="field" type={["price", "compareAt", "rating", "sortOrder", "total", "value", "minOrder", "maxDiscount", "usageLimit", "pricePerSqft", "stockQuantity", "lowStockThreshold"].includes(f) ? "number" : f === "expiresAt" || f === "endsAt" ? "datetime-local" : "text"}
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

function StaffPanel({ flash }) {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ username: "", password: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const response = await fetch("/api/admin/staff", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load staff accounts");
    setStaff(result.staff);
  };
  useEffect(() => { load().catch(error => flash(error.message)); }, []);

  const create = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create staff account");
      setForm({ username: "", password: "" });
      flash("Staff account created. They must change the password at first sign-in.");
      await load();
    } catch (error) {
      flash(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (account) => {
    if (!confirm(`Remove staff account "${account.username}"?`)) return;
    const response = await fetch(`/api/admin/staff?id=${account.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) return flash(result.error || "Could not remove staff account");
    flash("Staff account removed");
    load().catch(error => flash(error.message));
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-5">
        <h2 className="font-serif text-xl mb-2">Staff access limits</h2>
        <p className="text-sm text-cream/60">Staff can view orders, customers, and leads; update order or lead status; add lead follow-up notes; and send customer notifications. They cannot verify or change payments, export data, edit site settings, manage staff, or restore backups.</p>
      </div>
      <form onSubmit={create} className="glass rounded-2xl p-5 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
        <label className="text-xs text-cream/60">Username
          <input required minLength={3} maxLength={32} pattern="[a-zA-Z0-9._-]+" autoComplete="off" className="field mt-1" value={form.username} onChange={event => setForm({ ...form, username: event.target.value })} />
        </label>
        <label className="text-xs text-cream/60">Temporary password (12+ characters)
          <input required minLength={12} type="password" autoComplete="new-password" className="field mt-1" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} />
        </label>
        <button disabled={busy} className="btn btn-gold !py-3 !px-5">{busy ? "Creating…" : "Add staff"}</button>
      </form>
      <div className="glass rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[500px] text-sm">
          <thead><tr className="text-left text-[10px] uppercase tracking-[.2em] text-cream/40 border-b border-white/10"><th className="px-4 py-3">Username</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Created</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody>
            {staff.map(account => (
              <tr key={account.id} className="border-b border-white/5">
                <td className="px-4 py-3">{account.username}</td>
                <td className="px-4 py-3 capitalize">{account.role}</td>
                <td className="px-4 py-3">{new Date(account.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right"><button onClick={() => remove(account)} className="text-red-300 hover:underline">Remove</button></td>
              </tr>
            ))}
            {!staff.length && <tr><td colSpan={4} className="px-4 py-6 text-center text-cream/45">No staff accounts configured.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BackupPanel({ flash }) {
  const [busy, setBusy] = useState(false);

  const restore = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const file = new FormData(formElement).get("backup");
    if (!(file instanceof File)) return flash("Choose a backup file first");
    if (!confirm("Restore this backup and replace the current database? A pre-restore backup will download automatically, and all users will be signed out.")) return;

    setBusy(true);
    try {
      const response = await fetch("/api/admin/backup", { method: "POST", body: new FormData(formElement) });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Restore failed");
      }
      const backupBlob = await response.blob();
      const url = URL.createObjectURL(backupBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] || "Inspire_Pre_Restore_Backup.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      flash("Restore complete. Your pre-restore backup has been downloaded; sign in again.");
      setTimeout(() => { location.href = "/admin/login"; }, 1200);
    } catch (error) {
      flash(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-5">
        <h2 className="font-serif text-xl mb-2">Download a database backup</h2>
        <p className="text-sm text-cream/60 mb-4">The JSON backup contains customer/order data, password hashes, and configured integration credentials. Store it securely. Admin and customer sessions are intentionally excluded.</p>
        <a href="/api/admin/backup" className="btn btn-gold inline-flex">Download backup</a>
      </div>
      <form onSubmit={restore} className="glass rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="font-serif text-xl mb-2">Restore database</h2>
          <p className="text-sm text-cream/60">Restore replaces the current database. The uploaded file must match this installation’s schema. A copy of the current database downloads automatically before the restore completes.</p>
        </div>
        <input required type="file" name="backup" accept=".json,application/json" className="block w-full text-sm text-cream/70 file:mr-4 file:rounded-lg file:border-0 file:bg-gold file:px-4 file:py-2 file:text-espresso" />
        <button disabled={busy} className="btn btn-outline border-red-300/50 text-red-200">{busy ? "Restoring…" : "Restore from backup"}</button>
      </form>
    </div>
  );
}
