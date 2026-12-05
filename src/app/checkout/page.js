"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { toAED } from "@/lib/format";
import { SITE } from "@/lib/site";

const FREIGHT = { "Dubai": 350, "Abu Dhabi": 450, "Sharjah": 350, "Ajman": 400, "Ras Al Khaimah": 500, "Fujairah": 500, "Umm Al Quwain": 400 };

export default function CheckoutPage() {
  const { cart, refresh } = useStore();
  const [done, setDone] = useState(null);
  const [payMsg, setPayMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [coupon, setCoupon] = useState({ code: "", applied: null, error: "" });
  const [emirate, setEmirate] = useState("Dubai");
  const [payMethod, setPayMethod] = useState("cod");

  const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const discount = coupon.applied?.discount || 0;
  const shipping = FREIGHT[emirate] ?? 450;
  const tax = Math.round(Math.max(0, subtotal - discount) * 0.05 * 100) / 100;
  const total = Math.round((Math.max(0, subtotal - discount) + shipping + tax) * 100) / 100;

  useEffect(() => { refresh(); }, []); // eslint-disable-line

  const applyCoupon = async () => {
    if (!coupon.code.trim()) return;
    const r = await fetch("/api/coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: coupon.code, subtotal }) });
    const j = await r.json();
    if (j.valid) setCoupon(c => ({ ...c, applied: j, error: "" }));
    else setCoupon(c => ({ ...c, applied: null, error: j.reason || "Invalid code" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.target));
    const r = await fetch("/api/checkout", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, emirate, paymentMethod: payMethod, couponCode: coupon.applied?.code || "" }),
    });
    const j = await r.json();
    setBusy(false);
    if (j.ok) {
      setDone(j);
      refresh();
      if (payMethod !== "cod") {
        const p = await fetch("/api/payment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber: j.orderNumber }) });
        const pj = await p.json();
        setPayMsg(pj.message || "");
      }
    } else {
      alert(j.error || "Order failed");
    }
  };

  if (done) return (
    <div className="checkout-page pt-40 pb-24 px-6 text-center bg-espresso min-h-screen">
      <p className="text-gold text-5xl mb-6">✦</p>
      <h1 className="display text-4xl mb-4">Order Confirmed</h1>
      <p className="text-cream/60 mb-2">Order <span className="text-gold">{done.orderNumber}</span> has been received.</p>
      <p className="text-cream/60 mb-2">Total: <span className="text-gold">{toAED(done.total)}</span></p>
      {payMsg && <p className="glass rounded-xl max-w-md mx-auto px-5 py-3 text-sm text-champagne mb-4">{payMsg}</p>}
      <p className="text-cream/60 mb-8">Our concierge will contact you within 24 hours to arrange measurement & white-glove delivery.</p>
      <div className="checkout-page__success-actions flex gap-3 justify-center">
        <Link href={`/track?number=${done.orderNumber}`} className="btn btn-gold">Track This Order</Link>
        <Link href="/shop" className="btn btn-outline">Continue Browsing</Link>
      </div>
    </div>
  );

  return (
    <div className="checkout-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-[1.2fr_.8fr] gap-10">
        <div>
          <h1 className="display text-4xl mb-10">Checkout</h1>
          {cart.length === 0 ? <p className="text-cream/50">Your cart is empty. <Link href="/shop" className="text-gold">Browse the collection</Link>.</p> : (
            <form onSubmit={submit} className="glass rounded-3xl p-8 space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <input required name="name" placeholder="Full name" className="field" />
                <input required name="email" type="email" placeholder="Email" className="field" />
                <input required name="phone" placeholder="Phone / WhatsApp" className="field" />
                <select name="emirate" className="field" value={emirate} onChange={e => setEmirate(e.target.value)}>
                  {SITE.emirates.map(e => <option key={e}>{e}</option>)}
                </select>
              </div>
              <input required name="address" placeholder="Delivery address" className="field" />
              <input name="city" placeholder="City / Area" className="field" />
              <textarea name="notes" placeholder="Order notes — special dimensions, access instructions (optional)" rows={3} className="field" />

              <div>
                <p className="eyebrow mb-3">Payment Method</p>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  {[["cod", "Cash on Delivery"], ["bank", "Bank Transfer"], ["advance", "30% Advance (Custom)"], ["card", "Debit / Credit Card"]].map(([v, l]) => (
                    <label key={v} className={`glass rounded-xl px-4 py-3 flex items-center gap-3 cursor-pointer transition-all ${payMethod === v ? "border-gold/60" : ""}`}>
                      <input type="radio" name="paymentMethod" checked={payMethod === v} onChange={() => setPayMethod(v)} /> {l}
                    </label>
                  ))}
                </div>
                {payMethod === "card" && <p className="text-[11px] text-cream/45 mt-2">Online card payments activate once a payment provider is configured by the store owner. Bank transfer and cash on delivery are fully supported today.</p>}
              </div>

              <button disabled={busy} className="btn btn-gold w-full">{busy ? "Placing order…" : `Place Order · ${toAED(total)}`}</button>
            </form>
          )}
        </div>

        <aside className="checkout-page__summary glass rounded-3xl p-8 h-max sticky top-28">
          <p className="eyebrow mb-5">Order Summary</p>
          <div className="space-y-3 text-sm">
            {cart.map(i => (
              <div key={i.id} className="flex justify-between gap-3"><span className="text-cream/70 truncate">{i.qty}× {i.product.name}</span><span>{toAED(i.product.price * i.qty)}</span></div>
            ))}
            {cart.length > 0 && <>
              <div className="flex gap-2 pt-2">
                <input value={coupon.code} onChange={e => setCoupon({ ...coupon, code: e.target.value.toUpperCase() })} placeholder="Coupon code" className="field flex-1 !py-2" />
                <button type="button" onClick={applyCoupon} className="btn btn-outline !py-2 !px-4 !text-[10px]">Apply</button>
              </div>
              {coupon.error && <p className="text-red-400/80 text-xs">{coupon.error}</p>}
              {coupon.applied && <p className="text-gold text-xs">✓ {coupon.applied.label} applied</p>}
              <div className="border-t border-white/10 pt-3 space-y-1.5">
                <div className="flex justify-between text-cream/60"><span>Subtotal</span><span>{toAED(subtotal)}</span></div>
                {discount > 0 && <div className="flex justify-between text-gold"><span>Discount</span><span>−{toAED(discount)}</span></div>}
                <div className="flex justify-between text-cream/60"><span>Delivery ({emirate})</span><span>{toAED(shipping)}</span></div>
                <div className="flex justify-between text-cream/60"><span>VAT (5%)</span><span>{toAED(tax)}</span></div>
                <div className="flex justify-between font-serif text-lg pt-2"><span>Total</span><span className="text-gold">{toAED(total)}</span></div>
              </div>
            </>}
          </div>
          <p className="text-[11px] text-cream/40 mt-5">Free measurement visit included across the UAE. Coupons are validated server-side.</p>
        </aside>
      </div>
    </div>
  );
}
