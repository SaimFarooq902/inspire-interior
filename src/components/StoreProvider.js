"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

const StoreCtx = createContext(null);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [pixelConsent, setPixelConsent] = useState(false);
  const [region, setRegion] = useState(null); // { code, name, currency, languages, rtlSupport, whatsapp, zones… }
  const [regions, setRegions] = useState([]);

  const loadRegion = useCallback(async (code) => {
    try {
      const r = await fetch("/api/region" + (code ? "" : ""), { method: code ? "POST" : "GET", headers: { "Content-Type": "application/json" }, ...(code ? { body: JSON.stringify({ code }) } : {}) });
      const j = await r.json();
      if (j.region) { setRegion(j.region); setRegions(j.regions || []); document.cookie = "inspire_region=" + j.selectedRegionCode + "; path=/; max-age=15552000"; }
      return j;
    } catch { return null; }
  }, []);

  useEffect(() => { loadRegion(); }, [loadRegion]);
  useEffect(() => { setPixelConsent(localStorage.getItem("inspire_pixel_consent") === "1"); }, []);
  const grantPixelConsent = useCallback((v) => { localStorage.setItem("inspire_pixel_consent", v ? "1" : "0"); setPixelConsent(!!v); }, []);

  const toast = useCallback((msg) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [c, w] = await Promise.all([fetch("/api/cart").then(r => r.json()), fetch("/api/wishlist").then(r => r.json())]);
      setCart(c.items || []);
      setWishlist(w.items || []);
    } catch { }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const addToCart = async (productId, qty = 1) => {
    await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, qty }) });
    await refresh();
    toast("Added to cart");
    setCartOpen(true);
  };
  const updateCart = async (id, qty) => {
    await fetch("/api/cart", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, qty }) });
    await refresh();
  };
  const clearCart = async () => {
    await fetch("/api/cart?clear=1", { method: "DELETE" });
    await refresh();
  };
  const toggleWishlist = async (productId) => {
    const r = await fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) });
    const j = await r.json();
    await refresh();
    toast(j.added ? "Added to wishlist" : "Removed from wishlist");
  };
  const cartCount = cart.reduce((n, i) => n + i.qty, 0);
  const dir = region?.rtlSupport ? "rtl" : "ltr";

  return (
    <StoreCtx.Provider value={{ cart, wishlist, cartCount, cartOpen, setCartOpen, searchOpen, setSearchOpen, addToCart, updateCart, clearCart, toggleWishlist, refresh, toast, toasts, region, regions, setRegion: loadRegion, pixelConsent, grantPixelConsent }}>
      <div dir={dir}>{children}</div>
    </StoreCtx.Provider>
  );
}
