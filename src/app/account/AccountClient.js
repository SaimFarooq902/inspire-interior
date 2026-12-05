"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { toAED } from "@/lib/format";

const TABS = ["Profile", "Orders", "Quotations", "Support"];

export default function AccountClient() {
  const { toast } = useStore();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Profile");
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [auth, setAuth] = useState({ mode: "login", name: "", email: "", password: "", phone: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const r = await fetch("/api/account");
    const j = await r.json();
    setCustomer(j.customer);
    if (j.customer) setForm({ name: j.customer.name, phone: j.customer.phone || "", password: "" });
    setLoading(false);
  };
  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  const doAuth = async (e) => {
    e.preventDefault(); setBusy(true);
    const r = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: auth.mode, ...auth }) });
    const j = await r.json();
    setBusy(false);
    if (r.ok) { toast(auth.mode === "login" ? "Welcome back" : "Account created"); load(); }
    else toast(j.error || "Authentication failed");
  };

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const payload = { action: "update", name: form.name, phone: form.phone };
    if (form.password) payload.password = form.password;
    const r = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    toast(r.ok ? "Profile updated" : "Update failed");
    if (r.ok) setForm(f => ({ ...f, password: "" }));
    load();
  };

  const logout = async () => { await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) }); setCustomer(null); toast("Signed out"); };
  const ticket = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, kind: "support" }) });
    if (r.ok) { toast("Ticket submitted"); load(); }
  };

  if (loading) return <p className="text-cream/50 text-center py-20">Loading your salon…</p>;

  if (!customer) return (
    <div className="max-w-md mx-auto glass rounded-3xl p-8">
      <div className="flex gap-2 mb-7">
        {["login", "register"].map(m => (
          <button key={m} onClick={() => setAuth(a => ({ ...a, mode: m }))} className={`flex-1 py-2 rounded-full text-xs tracking-[.2em] uppercase transition-all ${auth.mode === m ? "bg-gold text-espresso font-semibold" : "glass"}`}>{m === "login" ? "Sign In" : "Create Account"}</button>
        ))}
      </div>
      <form onSubmit={doAuth} className="space-y-3">
        {auth.mode === "register" && <>
          <input required placeholder="Full name" className="field" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} />
          <input placeholder="Phone (optional)" className="field" value={auth.phone} onChange={e => setAuth({ ...auth, phone: e.target.value })} />
        </>}
        <input required type="email" placeholder="Email" className="field" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} />
        <input required type="password" placeholder={auth.mode === "register" ? "Password (8+ characters)" : "Password"} className="field" value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} />
        <button disabled={busy} className="btn btn-gold w-full">{busy ? "…" : auth.mode === "login" ? "Sign In" : "Create Account"}</button>
      </form>
      <p className="text-[11px] text-cream/40 mt-5 text-center">Guest checkout remains available — an account simply keeps your orders, quotations and saved addresses together.</p>
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="font-serif text-2xl">Welcome, {customer.name.split(" ")[0]}</p>
          <p className="text-cream/45 text-sm">{customer.email}</p>
        </div>
        <button onClick={logout} className="btn btn-outline !py-2 !text-[10px]">Sign Out</button>
      </div>
      <div className="flex gap-2 mb-8 flex-wrap">
        {TABS.map(t => <button key={t} onClick={() => setTab(t)} className={`glass rounded-full px-5 py-2 text-xs tracking-[.15em] uppercase ${tab === t ? "text-gold border-gold/60" : "hover:border-white/40"}`}>{t}</button>)}
      </div>

      {tab === "Profile" && (
        <form onSubmit={save} className="glass rounded-3xl p-8 max-w-lg space-y-4">
          <input className="field" placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="field" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <input className="field" type="password" placeholder="New password (optional)" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-gold">Save Changes</button>
        </form>
      )}
      {tab === "Orders" && (
        <div className="space-y-4">
          <p className="text-xs text-cream/45">Order and payment status refresh automatically. New updates also appear in the notification bell.</p>
          {customer.orders.length === 0 && <p className="text-cream/50">No orders yet. <span className="text-gold">Browse the collection</span> to begin.</p>}
          {customer.orders.map(o => (
            <div key={o.id} className="glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-serif text-lg text-gold">{o.number}</p>
                <p className="text-xs text-cream/45">{new Date(o.createdAt).toLocaleDateString()} · {o.items.length || "—"} items</p>
              </div>
              <p className="capitalize text-sm">{o.status.replace(/-/g, " ")} · {o.paymentStatus}</p>
              <p className="text-gold">{toAED(o.total)}</p>
              <a href={`/track?number=${o.number}`} className="text-[10px] tracking-[.2em] uppercase border-b border-gold/40 pb-0.5 hover:text-gold">Track</a>
            </div>
          ))}
        </div>
      )}
      {tab === "Quotations" && (
        <div className="space-y-4">
          {customer.quotes.length === 0 && <p className="text-cream/50">No quotations yet. Use the <span className="text-gold">Customizer</span> to request one.</p>}
          {customer.quotes.map(q => (
            <div key={q.id} className="glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div><p className="font-serif text-lg text-gold">{q.ref}</p><p className="text-xs text-cream/45">{q.productType} · {q.material}</p></div>
              <p className="capitalize text-sm">{q.status}</p>
              <p className="text-gold">{q.adminPrice ? toAED(q.adminPrice) : q.estimate ? `Est. ${toAED(q.estimate)}` : "Awaiting pricing"}</p>
            </div>
          ))}
        </div>
      )}
      {tab === "Support" && (
        <div className="grid md:grid-cols-2 gap-6">
          <form onSubmit={ticket} className="glass rounded-3xl p-7 space-y-3">
            <p className="eyebrow mb-2">New Ticket</p>
            <input required name="subject" placeholder="Subject" className="field" />
            <textarea required name="message" rows={4} placeholder="How can we help?" className="field" />
            <button className="btn btn-gold">Submit Ticket</button>
          </form>
          <div className="space-y-3">
            <p className="eyebrow">Your Tickets</p>
            {customer.tickets.length === 0 && <p className="text-cream/50 text-sm">No tickets open.</p>}
            {customer.tickets.map(t => (
              <div key={t.id} className="glass rounded-2xl p-4">
                <p className="text-sm">{t.subject} <span className={`text-[9px] uppercase tracking-widest ml-2 ${t.status === "open" ? "text-gold" : "text-cream/45"}`}>{t.status}</span></p>
                <p className="text-xs text-cream/50 mt-1">{t.message}</p>
                {t.reply && <p className="text-xs text-champagne mt-2">↳ {t.reply}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
