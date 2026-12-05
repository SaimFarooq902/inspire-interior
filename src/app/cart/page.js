"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { toAED } from "@/lib/format";

export default function CartPage() {
  const { cart, updateCart, clearCart } = useStore();
  const total = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  return (
    <div className="cart-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-5xl mx-auto">
        <h1 className="display text-4xl md:text-5xl mb-10">Your <em className="gold-text not-italic">Selection</em></h1>
        {cart.length === 0 ? (
          <div className="text-center py-20"><p className="text-cream/50 mb-6">Your cart awaits its first masterpiece.</p>
            <Link href="/shop" className="btn btn-gold">Explore the Collection</Link></div>
        ) : (
          <>
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.id} className="cart-page__item glass rounded-2xl p-4 flex gap-5 items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.product.image} alt="" className="w-24 h-24 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.product.slug}`} className="font-serif text-lg hover:text-gold transition-colors">{item.product.name}</Link>
                    <p className="text-xs text-cream/40">SKU {item.product.sku}</p>
                    <p className="text-gold mt-1">{toAED(item.product.price)}</p>
                  </div>
                  <div className="glass rounded-full flex items-center">
                    <button onClick={() => updateCart(item.id, item.qty - 1)} className="w-10 h-10 hover:text-gold">−</button>
                    <span className="w-8 text-center">{item.qty}</span>
                    <button onClick={() => updateCart(item.id, item.qty + 1)} className="w-10 h-10 hover:text-gold">+</button>
                  </div>
                  <p className="hidden sm:block w-28 text-right font-serif">{toAED(item.product.price * item.qty)}</p>
                </div>
              ))}
            </div>
            <div className="glass-strong rounded-2xl mt-8 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div><p className="text-cream/60 text-sm">Subtotal</p><p className="font-serif text-2xl text-gold">{toAED(total)}</p></div>
              <div className="cart-page__actions flex gap-3">
                <button onClick={clearCart} className="btn btn-outline">Clear Cart</button>
                <Link href="/checkout" className="btn btn-gold">Proceed to Checkout</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
