"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useStore } from "./StoreProvider";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";
import { toAED } from "@/lib/format";

const MEGA = {
  doors: { title: "Signature Doors", links: [["Main Entrance Doors", "/shop?category=doors"], ["Interior Doors", "/shop?category=doors"], ["Custom Carved Doors", "/shop?category=doors"], ["View all doors", "/shop?category=doors"]] },
  furniture: { title: "Fine Furniture", links: [["Living Room", "/shop?category=furniture"], ["Dining", "/shop?category=furniture"], ["Office & Desks", "/shop?category=furniture"], ["View all furniture", "/shop?category=furniture"]] },
  collections: { title: "Curated Collections", links: [["Best Sellers", "/shop?tag=best"], ["New Arrivals", "/shop?tag=new"], ["Featured", "/shop?tag=featured"], ["All Products", "/shop"]] },
};

export default function Header() {
  const { cartCount, setCartOpen, setSearchOpen, wishlist, region, regions, setRegion } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [country, setCountry] = useState("Dubai");
  const [lang, setLang] = useState("en");
  // Languages actually supported by the selected market (en / ar / ur)
  const langOptions = region?.languages?.length ? region.languages.map(l => ({ code: l, label: { en: "English", ar: "العربية", ur: "اردو" }[l] || l })) : SITE.languages;
  const pathname = usePathname();
  const timer = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setMobile(false); setMega(null); }, [pathname]);

  const enter = (key) => { clearTimeout(timer.current); setMega(key); };
  const leave = () => { timer.current = setTimeout(() => setMega(null), 120); };

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? "glass-strong shadow-[0_10px_40px_rgba(0,0,0,.35)]" : "bg-transparent"}`}>
      {/* Utility bar */}
      <div className={`hidden md:flex items-center justify-between text-[11px] tracking-[.18em] uppercase px-6 lg:px-10 transition-all duration-500 ${scrolled ? "h-0 overflow-hidden opacity-0" : "h-9 opacity-80"}`}>
        <span>Complimentary design consultation across the {region?.name || "UAE"}{region?.currency ? " · " + region.currency : ""}</span>
        <div className="flex items-center gap-5">
          <div className="relative group">
            <button className="flex items-center gap-1 hover:text-gold transition-colors">{region?.name || "UAE"} <span className="text-[8px]">▾</span></button>
            <div className="absolute right-0 top-full glass-strong rounded-xl p-2 hidden group-hover:block min-w-[200px]">
              {SITE.emirates.map(e => (
                <button key={e} onClick={() => setCountry(e)} className={`block w-full text-left px-3 py-1.5 rounded-lg hover:text-gold ${country === e ? "text-gold" : ""}`}>{e}</button>
              ))}
              {regions.length > 0 && <div className="border-t border-white/10 mt-1 pt-1">
                {regions.map(r => (
                  <button key={r.code} onClick={() => setRegion(r.code)} className={`block w-full text-left px-3 py-1.5 rounded-lg hover:text-gold text-[10px] ${region?.code === r.code ? "text-gold" : ""}`}>{r.name} · {r.currency}</button>
                ))}
              </div>}
            </div>
          </div>
          <div className="relative group">
            <button className="flex items-center gap-1 hover:text-gold transition-colors">{region?.languages?.length > 1 ? lang.toUpperCase() : lang} <span className="text-[8px]">▾</span></button>
            <div className="absolute right-0 top-full glass-strong rounded-xl p-2 hidden group-hover:block min-w-[110px]">
              {langOptions.map(l => (
                <button key={l.code} onClick={() => setLang(l.code)} className={`block w-full text-left px-3 py-1.5 rounded-lg hover:text-gold ${lang === l.code ? "text-gold" : ""}`}>{l.label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="flex items-center justify-between px-5 lg:px-10 h-16 md:h-[72px]">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="w-9 h-9 rounded-full border border-gold/60 flex items-center justify-center font-serif text-gold text-lg group-hover:bg-gold group-hover:text-espresso transition-all duration-500">I</span>
          <span className="leading-tight">
            <span className="block font-serif text-lg tracking-wide">Inspire Interiors</span>
            <span className="block text-[9px] tracking-[.3em] uppercase text-gold/80">Doors · Interiors · Craft</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-[12px] tracking-[.16em] uppercase">
          <div onMouseEnter={() => enter("doors")} onMouseLeave={leave} className="relative py-3">
            <Link href="/shop?category=doors" className={`hover:text-gold transition-colors ${mega === "doors" ? "text-gold" : ""}`}>Doors</Link>
          </div>
          <div onMouseEnter={() => enter("furniture")} onMouseLeave={leave} className="relative py-3">
            <Link href="/shop?category=furniture" className={`hover:text-gold transition-colors ${mega === "furniture" ? "text-gold" : ""}`}>Furniture</Link>
          </div>
          <Link href="/shop?category=kitchens" className="hover:text-gold transition-colors py-3">Kitchens</Link>
          <Link href="/shop?category=wardrobes" className="hover:text-gold transition-colors py-3">Wardrobes</Link>
          <div onMouseEnter={() => enter("collections")} onMouseLeave={leave} className="relative py-3">
            <Link href="/shop" className={`hover:text-gold transition-colors ${mega === "collections" ? "text-gold" : ""}`}>Collections</Link>
          </div>
          <Link href="/story" className="hover:text-gold transition-colors py-3">Atelier</Link>
          <Link href="/customizer" className="hover:text-gold transition-colors py-3">Customizer</Link>
          <Link href="/projects" className="hover:text-gold transition-colors py-3">Projects</Link>
          <Link href="/materials" className="hover:text-gold transition-colors py-3">Materials</Link>
          <Link href="/track" className="hover:text-gold transition-colors py-3">Track Order</Link>
        </nav>

        {/* Mega menu */}
        {mega && MEGA[mega] && (
          <div onMouseEnter={() => enter(mega)} onMouseLeave={leave}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-1 w-[520px] glass-strong rounded-2xl p-7 shadow-2xl animate-[fadeDown_.3s_ease]">
            <p className="eyebrow mb-4">{MEGA[mega].title}</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {MEGA[mega].links.map(([label, href]) => (
                <Link key={label} href={href} className="text-sm py-1.5 border-b border-white/5 hover:text-gold hover:border-gold/40 transition-colors">{label}</Link>
              ))}
            </div>
            <Link href="/shop" className="btn btn-outline mt-5 !py-2 !px-5 !text-[10px]">Browse everything →</Link>
          </div>
        )}

        <div className="flex items-center gap-2 md:gap-4">
          <button onClick={() => setSearchOpen(true)} aria-label="Search" className="p-2 hover:text-gold transition-colors">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
          </button>
          <Link href="/wishlist" aria-label="Wishlist" className="relative p-2 hover:text-gold transition-colors hidden sm:block">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21C7 16.5 3 13 3 8.8 3 6 5.2 4 7.8 4c1.7 0 3.3.9 4.2 2.3C13 4.9 14.6 4 16.2 4 18.8 4 21 6 21 8.8c0 4.2-4 7.7-9 12.2z" /></svg>
            {wishlist.length > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold text-espresso text-[9px] flex items-center justify-center">{wishlist.length}</span>}
          </Link>
          <button onClick={() => setCartOpen(true)} aria-label="Cart" className="relative p-2 hover:text-gold transition-colors">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 016 0" /></svg>
            {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold text-espresso text-[9px] flex items-center justify-center">{cartCount}</span>}
          </button>
          <Link href="/account" aria-label="Account" className="p-2 hover:text-gold transition-colors hidden sm:block">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
          </Link>
          <Link href="/shop" className="btn btn-gold hidden xl:inline-flex !py-2.5 !px-6 !text-[10px]">Book Consultation</Link>
          <button onClick={() => setMobile(!mobile)} className="lg:hidden p-2" aria-label="Menu">
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">{mobile ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobile && (
        <div className="lg:hidden glass-strong border-t border-white/10 px-6 py-6 max-h-[70vh] overflow-y-auto">
          {["Doors", "Furniture", "Kitchens", "Wardrobes", "Customizer", "Projects", "Materials", "Track Order", "Atelier", "Wishlist"].map(label => (
            <Link key={label} href={label === "Atelier" ? "/story" : label === "Wishlist" ? "/wishlist" : label === "Customizer" ? "/customizer" : label === "Projects" ? "/projects" : label === "Materials" ? "/materials" : label === "Track Order" ? "/track" : `/shop?category=${label.toLowerCase().replace(/\s+/g, "-")}`}
              className="block py-3 border-b border-white/5 font-serif text-lg hover:text-gold transition-colors">{label}</Link>
          ))}
          <Link href="/shop" className="btn btn-gold w-full mt-5">Book Consultation</Link>
        </div>
      )}
      <style jsx>{`
        @keyframes fadeDown { from { opacity: 0; transform: translate(-50%, -8px); } to { opacity: 1; transform: translate(-50%, 0); } }
      `}</style>
    </header>
  );
}
