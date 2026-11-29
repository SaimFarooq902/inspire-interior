"use client";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { toAED, discountPct } from "@/lib/format";

export default function ProductClient({ p, gallery }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [img, setImg] = useState(p.image);
  const [qty, setQty] = useState(1);
  const off = discountPct(p.price, p.compareAt);
  const wished = wishlist.some(w => w.product.id === p.id);

  return (
    <div className="grid lg:grid-cols-2 gap-12">
      <div>
        <div className="glass rounded-3xl overflow-hidden aspect-[4/5]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={p.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex gap-3 mt-4">
          {gallery.map(g => (
            <button key={g} onClick={() => setImg(g)} className={`rounded-xl overflow-hidden w-20 h-20 border transition-all ${img === g ? "border-gold" : "border-white/10 hover:border-white/40"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="eyebrow mb-3">{p.category.replace(/-/g, " ")}</p>
        <h1 className="display text-4xl md:text-5xl mb-4">{p.name}</h1>
        <p className="text-[11px] text-cream/40 mb-5">SKU {p.sku} · Material: {p.material}</p>
        <div className="flex items-baseline gap-4 mb-8">
          <span className="font-serif text-3xl text-gold">{toAED(p.price)}</span>
          {p.compareAt && <><span className="text-cream/40 line-through">{toAED(p.compareAt)}</span><span className="bg-gold text-espresso text-xs font-semibold px-2.5 py-1 rounded-full">−{off}%</span></>}
        </div>
        <p className="text-cream/70 leading-relaxed mb-8 max-w-lg">{p.description}</p>

        <div className="flex items-center gap-4 mb-8">
          <div className="glass rounded-full flex items-center">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-11 h-11 hover:text-gold">−</button>
            <span className="w-8 text-center">{qty}</span>
            <button onClick={() => setQty(qty + 1)} className="w-11 h-11 hover:text-gold">+</button>
          </div>
          <button onClick={() => addToCart(p.id, qty)} className="btn btn-gold flex-1">Add to Cart</button>
          <button onClick={() => toggleWishlist(p.id)} aria-label="Wishlist" className={`glass w-12 h-12 rounded-full flex items-center justify-center hover:border-gold transition-all ${wished ? "text-gold" : ""}`}>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6"><path d="M12 21C7 16.5 3 13 3 8.8 3 6 5.2 4 7.8 4c1.7 0 3.3.9 4.2 2.3C13 4.9 14.6 4 16.2 4 18.8 4 21 6 21 8.8c0 4.2-4 7.7-9 12.2z" /></svg>
          </button>
        </div>

        <div id="customise" className="glass rounded-2xl p-6 mb-8">
          <p className="eyebrow mb-4">Bespoke Options</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[["Finish", ["Natural", "Smoked", "Stained"]], ["Hardware", ["Brass", "Matte Black", "Chrome"]]].map(([label, opts]) => (
              <div key={label}>
                <p className="text-cream/50 text-xs tracking-[.2em] uppercase mb-2">{label}</p>
                <select className="field">{opts.map(o => <option key={o}>{o}</option>)}</select>
              </div>
            ))}
          </div>
          <p className="text-xs text-cream/50 mt-4">Custom dimensions available — our design team confirms within 24 hours.</p>
        </div>

        <ul className="space-y-2 text-sm text-cream/60">
          {["10-year structural warranty", "White-glove delivery across the UAE", "Free design consultation included"].map(t => (
            <li key={t} className="flex gap-2 items-center"><span className="text-gold">✓</span>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
