"use client";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";

const STAGES = [
  ["new", "Order Received"], ["confirmed", "Confirmation"], ["measurement", "Measurement"],
  ["production", "Production"], ["finishing", "Finishing"], ["quality", "Quality Inspection"],
  ["dispatched", "Dispatched"], ["delivered", "Delivered"],
];

export default function TrackPage() {
  const { toast } = useStore();
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(""); setOrder(null);
    const f = Object.fromEntries(new FormData(e.target));
    const r = await fetch(`/api/track?number=${encodeURIComponent(f.number)}&email=${encodeURIComponent(f.email || "")}`);
    const j = await r.json();
    setBusy(false);
    if (r.ok) setOrder(j.order);
    else setErr(j.error || "Order not found");
  };

  return (
    <div className="track-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <p className="eyebrow mb-3">Order Tracking</p>
          <h1 className="display text-4xl md:text-5xl">Follow your <em className="gold-text not-italic">commission</em></h1>
        </div>
        <form onSubmit={submit} className="track-page__form glass rounded-3xl p-8 mb-10">
          <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <label className="text-xs text-cream/60">Order number<input name="number" required placeholder="INS-2026-00001" className="field mt-1" /></label>
            <label className="text-xs text-cream/60">Email used at checkout<input name="email" type="email" required placeholder="you@email.com" className="field mt-1" /></label>
            <button className="btn btn-gold">{busy ? "Searching…" : "Track"}</button>
          </div>
          {err && <p className="text-red-400/80 text-sm mt-3">{err}</p>}
        </form>

        {order && (
          <div className="track-page__result glass rounded-3xl p-8">
            <div className="flex flex-wrap justify-between gap-4 mb-8">
              <div><p className="text-cream/45 text-xs tracking-[.2em] uppercase">Order</p><p className="font-serif text-2xl text-gold">{order.number}</p></div>
              <div><p className="text-cream/45 text-xs tracking-[.2em] uppercase">Status</p><p className="capitalize">{order.status.replace(/-/g, " ")}</p></div>
              <div><p className="text-cream/45 text-xs tracking-[.2em] uppercase">Payment</p><p className="capitalize">{order.paymentStatus} · {order.paymentMethod}</p></div>
              <div><p className="text-cream/45 text-xs tracking-[.2em] uppercase">Total</p><p className="text-gold">AED {Number(order.total).toLocaleString()}</p></div>
            </div>
            {/* Progress rail */}
            <div className="relative mb-10">
              <div className="absolute top-3 left-0 right-0 h-px bg-white/10" />
              <div className="absolute top-3 left-0 h-px bg-gold transition-all duration-700" style={{ width: `${(order.stageIndex / (STAGES.length - 1)) * 100}%` }} />
              <div className="relative flex justify-between">
                {STAGES.map(([key, label], i) => (
                  <div key={key} className="flex flex-col items-center text-center flex-1">
                    <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] ${i <= order.stageIndex ? "bg-gold border-gold text-espresso" : "border-white/20 bg-espresso text-cream/40"}`}>{i <= order.stageIndex ? "✓" : i + 1}</span>
                    <span className={`text-[9px] tracking-wider uppercase mt-2 hidden md:block ${i <= order.stageIndex ? "text-champagne" : "text-cream/35"}`}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-8 text-sm">
              <div>
                <p className="eyebrow mb-3">Items</p>
                <ul className="space-y-1.5 text-cream/70">
                  {order.items.map((it, i) => <li key={i} className="flex justify-between"><span>{it.qty}× {it.name}</span><span>AED {Number(it.price * it.qty).toLocaleString()}</span></li>)}
                </ul>
              </div>
              <div>
                <p className="eyebrow mb-3">Workshop Log</p>
                {order.production?.updates?.length ? (
                  <ul className="space-y-2 text-cream/70">
                    {order.production.updates.map((u, i) => (
                      <li key={i} className="border-l border-gold/40 pl-3"><span className="capitalize text-champagne">{u.stage}</span> — {u.note || "stage updated"}<span className="block text-[10px] text-cream/40">{new Date(u.at).toLocaleString()}</span></li>
                    ))}
                  </ul>
                ) : <p className="text-cream/50">Awaiting first workshop update.</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
