"use client";
import { useStore } from "@/components/StoreProvider";
import { toAED } from "@/lib/format";
import Link from "next/link";

export default function WishlistPage() {
  const { wishlist, addToCart, toggleWishlist } = useStore();
  return (
    <div className="wishlist-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="display text-4xl md:text-5xl mb-10">Your <em className="gold-text not-italic">Wishlist</em></h1>
        {wishlist.length === 0 ? <p className="text-cream/50">Nothing saved yet. <Link href="/shop" className="text-gold">Find something you love</Link>.</p> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map(w => (
              <div key={w.id} className="wishlist-page__card glass rounded-2xl overflow-hidden card-hover">
                <Link href={`/product/${w.product.slug}`} className="block aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={w.product.image} alt="" loading="lazy" className="w-full h-full object-cover" />
                </Link>
                <div className="p-5">
                  <p className="font-serif text-lg">{w.product.name}</p>
                  <p className="text-gold mt-1 mb-4">{toAED(w.product.price)}</p>
                  <div className="flex gap-2">
                    <button onClick={() => addToCart(w.product.id)} className="btn btn-gold flex-1 !py-2 !text-[10px]">Add to Cart</button>
                    <button onClick={() => toggleWishlist(w.product.id)} className="btn btn-outline !py-2 !text-[10px]">Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
