"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "./StoreProvider";
import { toAED, discountPct } from "@/lib/format";
import { Icon } from "./Icon";

export function ProductCard({ p, priorityTag }) {
  const { addToCart, toggleWishlist, wishlist, toast } = useStore();
  const [qv, setQv] = useState(false);
  const off = discountPct(p.price, p.compareAt);
  const wished = wishlist.some(w => w.product.id === p.id);
  return (
    <>
      <article className="group glass rounded-2xl overflow-hidden card-hover relative">
        <Link href={`/product/${p.slug}`} className="block relative aspect-[4/5] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = "/site/1600585154340-be6161a56a0c.jpg";
            }}
            className="zoom-img w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-transparent to-transparent opacity-70" />
          {off && <span className="absolute top-3 left-3 bg-gold text-espresso text-[10px] font-semibold tracking-widest px-2.5 py-1 rounded-full">−{off}%</span>}
          {priorityTag && <span className="absolute top-3 right-3 glass rounded-full px-2.5 py-1 text-[9px] tracking-[.2em] uppercase text-champagne">{priorityTag}</span>}
        </Link>
        <button onClick={() => toggleWishlist(p.id)} aria-label="Wishlist"
          className={`absolute top-3 ${priorityTag ? "right-14" : "right-3"} w-9 h-9 rounded-full glass flex items-center justify-center transition-all hover:border-gold ${wished ? "text-gold" : "text-cream"}`}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6"><path d="M12 21C7 16.5 3 13 3 8.8 3 6 5.2 4 7.8 4c1.7 0 3.3.9 4.2 2.3C13 4.9 14.6 4 16.2 4 18.8 4 21 6 21 8.8c0 4.2-4 7.7-9 12.2z" /></svg>
        </button>
        {/* Quick actions */}
        <div className="absolute inset-x-3 bottom-[calc(38%+10px)] flex gap-2 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-400">
          <button onClick={() => setQv(true)} className="glass-strong flex-1 rounded-full py-2 text-[10px] tracking-[.18em] uppercase hover:text-gold transition-colors">Quick View</button>
          <button onClick={() => addToCart(p.id)} className="btn-gold rounded-full px-4 text-[10px] tracking-[.18em] uppercase font-semibold">Add</button>
        </div>
        <div className="p-5">
          <p className="text-[10px] tracking-[.25em] uppercase text-gold/70 mb-1">{p.category.replace(/-/g, " ")}</p>
          <Link href={`/product/${p.slug}`} className="font-serif text-lg leading-snug hover:text-gold transition-colors">{p.name}</Link>
          <p className="text-[11px] text-cream/40 mt-0.5">SKU {p.sku}</p>
          <div className="flex items-center justify-between mt-3">
            <div>
              <span className="text-gold font-semibold">{toAED(p.price)}</span>
              {p.compareAt && <span className="text-cream/40 line-through text-xs ml-2">{toAED(p.compareAt)}</span>}
            </div>
            <Link href={`/product/${p.slug}#customise`} className="text-[10px] tracking-[.2em] uppercase border-b border-gold/40 hover:text-gold transition-colors pb-0.5">Customize</Link>
          </div>
        </div>
      </article>
      {qv && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 overflow-y-auto" onClick={() => setQv(false)}>
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" />
          <div className="relative glass-strong rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto grid md:grid-cols-2 my-auto shadow-2xl border border-white/10" onClick={e => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image}
              alt={p.name}
              onError={(e) => {
                e.currentTarget.src = "/site/1600585154340-be6161a56a0c.jpg";
              }}
              className="h-56 md:h-full w-full object-cover"
            />
            <div className="p-6 md:p-8">
              <button onClick={() => setQv(false)} className="absolute top-4 right-5 text-xl hover:text-gold" aria-label="Close">×</button>
              <p className="eyebrow mb-2">{p.category.replace(/-/g, " ")}</p>
              <h3 className="font-serif text-2xl mb-2">{p.name}</h3>
              <p className="text-[11px] text-cream/40 mb-3">SKU {p.sku} · {p.material}</p>
              <p className="text-sm text-cream/70 mb-4">{p.description}</p>
              <p className="text-gold text-xl font-serif mb-6">{toAED(p.price)}</p>
              <div className="flex gap-3">
                <button onClick={() => { addToCart(p.id); setQv(false); }} className="btn btn-gold flex-1">Add to Cart</button>
                <Link href={`/product/${p.slug}`} className="btn btn-outline">Details</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ProductGrid({ products, tag }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map(p => <ProductCard key={p.id} p={p} priorityTag={tag} />)}
    </div>
  );
}

export function ProductCarousel({ products, tag }) {
  const ref = useRef(null);
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-6 px-6">
        {products.map(p => <div key={p.id} className="snap-start shrink-0 w-[280px] md:w-[300px]"><ProductCard p={p} priorityTag={tag} /></div>)}
      </div>
      <div className="hidden md:flex gap-3 mt-6 justify-center">
        <button onClick={() => scroll(-1)} className="glass w-11 h-11 rounded-full hover:border-gold transition-colors" aria-label="Previous">←</button>
        <button onClick={() => scroll(1)} className="glass w-11 h-11 rounded-full hover:border-gold transition-colors" aria-label="Next">→</button>
      </div>
    </div>
  );
}
