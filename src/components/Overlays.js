"use client";
import { useEffect, useState } from "react";
import { useStore } from "./StoreProvider";
import { toAED } from "@/lib/format";
import Link from "next/link";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCart, clearCart, toast } = useStore();
  const total = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  return (
    <>
      <div onClick={() => setCartOpen(false)} className={`fixed inset-0 bg-black/60 z-[60] transition-opacity duration-400 ${cartOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
      <aside className={`fixed top-0 right-0 h-full w-full max-w-md z-[61] glass-strong border-l border-white/15 flex flex-col transition-transform duration-500 ${cartOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <h3 className="font-serif text-xl">Your Selection <span className="text-gold text-sm">({cart.length})</span></h3>
          <button onClick={() => setCartOpen(false)} className="p-2 hover:text-gold text-xl" aria-label="Close">×</button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 && <p className="text-cream/60 text-sm py-10 text-center">Your cart awaits its first masterpiece.</p>}
          {cart.map(item => (
            <div key={item.id} className="glass rounded-xl p-3 flex gap-4 items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.product.image} alt={item.product.name} className="w-16 h-16 object-cover rounded-lg" />
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{item.product.name}</p>
                <p className="text-gold text-sm">{toAED(item.product.price)}</p>
                <div className="flex items-center gap-2 mt-1">
                  <button onClick={() => updateCart(item.id, item.qty - 1)} className="w-6 h-6 rounded border border-white/20 hover:border-gold">−</button>
                  <span className="text-sm w-6 text-center">{item.qty}</span>
                  <button onClick={() => updateCart(item.id, item.qty + 1)} className="w-6 h-6 rounded border border-white/20 hover:border-gold">+</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-5 border-t border-white/10">
          <div className="flex justify-between mb-4 text-sm"><span className="text-cream/60">Subtotal</span><span className="font-serif text-lg text-gold">{toAED(total)}</span></div>
          <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-gold w-full">Proceed to Checkout</Link>
          <div className="flex gap-2 mt-2">
            <Link href="/cart" onClick={() => setCartOpen(false)} className="btn btn-outline flex-1 !text-[10px]">View Cart</Link>
            {cart.length > 0 && <button onClick={clearCart} className="btn btn-outline flex-1 !text-[10px]">Clear</button>}
          </div>
        </div>
      </aside>
    </>
  );
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(async () => {
      if (!q.trim()) return setResults([]);
      const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const j = await r.json();
      setResults(j.results || []);
    }, 250);
    return () => clearTimeout(t);
  }, [q, searchOpen]);
  if (!searchOpen) return null;
  return (
    <div className="fixed inset-0 z-[70] glass-strong flex flex-col items-center pt-28 px-6" onClick={() => setSearchOpen(false)}>
      <div className="w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search doors, kitchens, wardrobes…"
          className="w-full bg-transparent border-b border-gold/50 pb-4 font-serif text-3xl outline-none placeholder:text-cream/30" />
        <div className="mt-6 space-y-2 max-h-[50vh] overflow-y-auto">
          {results.map(r => (
            <Link key={r.id} href={`/product/${r.slug}`} onClick={() => setSearchOpen(false)} className="glass rounded-xl p-3 flex items-center gap-4 hover:border-gold/50 transition-colors">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.image} alt="" className="w-14 h-14 rounded-lg object-cover" />
              <div><p>{r.name}</p><p className="text-xs text-gold">{toAED(r.price)} · {r.category}</p></div>
            </Link>
          ))}
          {q && results.length === 0 && <p className="text-cream/50 text-sm py-4">No results — try “walnut” or “kitchen”.</p>}
        </div>
      </div>
      <button className="absolute top-6 right-8 text-2xl hover:text-gold" onClick={() => setSearchOpen(false)}>×</button>
    </div>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] space-y-2">
      {toasts.map(t => (
        <div key={t.id} className="glass-strong rounded-full px-6 py-3 text-sm border border-gold/40 shadow-xl">{t.msg}</div>
      ))}
    </div>
  );
}
