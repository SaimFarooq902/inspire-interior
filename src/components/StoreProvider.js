"use client";
import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { getT } from "@/lib/translations";
import { DEFAULT_RATES, CURRENCY_SYMBOLS } from "@/lib/pricingEngine";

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
  const [currentLang, setCurrentLang] = useState("en");
  const [boqItems, setBoqItems] = useState([]);
  const [currencyOverride, setCurrencyOverride] = useState(null);

  // Active currency: either explicitly chosen or from detected/chosen region
  const activeCurrency = currencyOverride || region?.currency || "AED";

  // Load language from storage
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("inspire_lang");
      if (savedLang) setCurrentLang(savedLang);
      const savedBoq = localStorage.getItem("inspire_boq");
      if (savedBoq) setBoqItems(JSON.parse(savedBoq));
      const savedCurr = localStorage.getItem("inspire_currency");
      if (savedCurr) setCurrencyOverride(savedCurr);
    } catch { }
  }, []);

  const setLanguage = useCallback((code) => {
    const safe = ["en", "ur", "ar"].includes(code) ? code : "en";
    setCurrentLang(safe);
    try {
      localStorage.setItem("inspire_lang", safe);
    } catch { }
  }, []);

  const setCurrency = useCallback((curr) => {
    setCurrencyOverride(curr);
    try {
      localStorage.setItem("inspire_currency", curr);
    } catch { }
  }, []);

  const t = useMemo(() => getT(currentLang), [currentLang]);

  const loadRegion = useCallback(async (code) => {
    try {
      const r = await fetch("/api/region" + (code ? "" : ""), {
        method: code ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        ...(code ? { body: JSON.stringify({ code }) } : {}),
      });
      const j = await r.json();
      if (j.region) {
        setRegion(j.region);
        setRegions(j.regions || []);
        document.cookie = "inspire_region=" + j.selectedRegionCode + "; path=/; max-age=15552000";
      }
      return j;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    loadRegion();
  }, [loadRegion]);

  useEffect(() => {
    setPixelConsent(localStorage.getItem("inspire_pixel_consent") === "1");
  }, []);

  const grantPixelConsent = useCallback((v) => {
    localStorage.setItem("inspire_pixel_consent", v ? "1" : "0");
    setPixelConsent(!!v);
  }, []);

  const toast = useCallback((msg) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3400);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [c, w] = await Promise.all([
        fetch("/api/cart").then((r) => r.json()),
        fetch("/api/wishlist").then((r) => r.json()),
      ]);
      setCart(c.items || []);
      setWishlist(w.items || []);
    } catch { }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addToCart = async (productId, qty = 1) => {
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty }),
    });
    await refresh();
    toast("Added to cart");
    setCartOpen(true);
  };

  const updateCart = async (id, qty) => {
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, qty }),
    });
    await refresh();
  };

  const clearCart = async () => {
    await fetch("/api/cart?clear=1", { method: "DELETE" });
    await refresh();
  };

  const toggleWishlist = async (productId) => {
    const r = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    const j = await r.json().catch(() => ({}));
    await refresh();
    toast(r.ok ? (j.added ? "Added to wishlist" : "Removed from wishlist") : "Unable to update wishlist");
  };

  // ---------------- Multi-Room BoQ Management ----------------
  const saveBoqState = (items) => {
    setBoqItems(items);
    try {
      localStorage.setItem("inspire_boq", JSON.stringify(items));
    } catch { }
  };

  const addBoqItem = useCallback((item) => {
    const newItem = {
      id: "boq_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      room: item.room || "Main Entrance",
      title: item.title || "Custom Woodwork Piece",
      specs: item.specs || "",
      qty: Math.max(1, Number(item.qty) || 1),
      unitPriceAED: Number(item.unitPriceAED) || 0,
      pricingConfig: item.pricingConfig || null,
      notes: item.notes || "",
      category: item.category || "doors",
    };
    setBoqItems((prev) => {
      const next = [...prev, newItem];
      try {
        localStorage.setItem("inspire_boq", JSON.stringify(next));
      } catch { }
      return next;
    });
    toast(`Added "${newItem.title}" to BoQ (${newItem.room})`);
  }, [toast]);

  const updateBoqItem = useCallback((id, updates) => {
    setBoqItems((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, ...updates } : item));
      try {
        localStorage.setItem("inspire_boq", JSON.stringify(next));
      } catch { }
      return next;
    });
  }, []);

  const removeBoqItem = useCallback((id) => {
    setBoqItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem("inspire_boq", JSON.stringify(next));
      } catch { }
      return next;
    });
    toast("Item removed from BoQ");
  }, [toast]);

  const clearBoq = useCallback(() => {
    setBoqItems([]);
    try {
      localStorage.removeItem("inspire_boq");
    } catch { }
    toast("BoQ cleared");
  }, [toast]);

  // Price conversion helper according to active currency
  const formatPrice = useCallback((amountInAED) => {
    const rate = region?.exchangeRate || DEFAULT_RATES[activeCurrency] || 1.0;
    const val = (Number(amountInAED) || 0) * rate;
    const sym = CURRENCY_SYMBOLS[activeCurrency] || activeCurrency + " ";
    if (["KWD", "BHD", "OMR"].includes(activeCurrency)) {
      return sym + Number(val).toLocaleString("en", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    }
    return sym + Math.round(val).toLocaleString("en");
  }, [activeCurrency, region]);

  const cartCount = cart.reduce((n, i) => n + i.qty, 0);
  const boqCount = boqItems.reduce((n, i) => n + (Number(i.qty) || 1), 0);

  // Direction: Urdu and Arabic trigger RTL layout
  const isRtl = ["ur", "ar"].includes(currentLang);
  const dir = isRtl ? "rtl" : "ltr";

  return (
    <StoreCtx.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        addToCart,
        updateCart,
        clearCart,
        toggleWishlist,
        refresh,
        toast,
        toasts,
        region,
        regions,
        setRegion: loadRegion,
        activeCurrency,
        setCurrency,
        currentLang,
        setLanguage,
        isRtl,
        t,
        formatPrice,
        boqItems,
        boqCount,
        addBoqItem,
        updateBoqItem,
        removeBoqItem,
        clearBoq,
        pixelConsent,
        grantPixelConsent,
      }}
    >
      <div dir={dir} className={isRtl ? "font-sans-rtl" : ""}>
        {children}
      </div>
    </StoreCtx.Provider>
  );
}
