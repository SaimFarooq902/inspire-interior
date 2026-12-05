"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useStore } from "./StoreProvider";
import { usePathname } from "next/navigation";
import { BrandLogoHorizontal } from "./BrandLogo";
import CustomerNotificationBell from "./CustomerNotificationBell";

export default function Header({ announcements = [] }) {
  const {
    cartCount,
    setCartOpen,
    setSearchOpen,
    wishlist,
    region,
    regions,
    setRegion,
    currentLang,
    setLanguage,
    activeCurrency,
    setCurrency,
    boqCount,
    t,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(() => announcements.length > 0);
  const pathname = usePathname();
  const timer = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > (announcements.length ? 36 : 24));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [announcements.length]);

  useEffect(() => {
    setMobile(false);
    setMega(null);
  }, [pathname]);

  useEffect(() => {
    const dismissAnnouncement = () => setAnnouncementVisible(false);
    window.addEventListener("inspire-announcement-dismiss", dismissAnnouncement);
    return () => window.removeEventListener("inspire-announcement-dismiss", dismissAnnouncement);
  }, []);

  const enter = (key) => {
    clearTimeout(timer.current);
    setMega(key);
  };
  const leave = () => {
    timer.current = setTimeout(() => setMega(null), 140);
  };

  const MEGA_MENUS = {
    doors: {
      title: "Architectural Wood Doors",
      description: "Solid timber entrances, concealed pivot systems, carved heritage portals & acoustic room doors.",
      links: [
        ["Main Entrance Doors", "/doors?type=entrance"],
        ["Interior Room Doors", "/doors?type=interior"],
        ["Carved Heritage Portals", "/doors?type=carved"],
        ["Frameless Pivot Doors", "/doors?type=pivot"],
        ["3D Finish Visualizer", "/visualizer"],
        ["Price Calculator", "/calculator"],
      ],
    },
    woodwork: {
      title: "Interior Woodwork & Joinery",
      description: "Complete architectural joinery: luxury custom kitchens, acoustic wall paneling, and media consoles.",
      links: [
        ["Kitchen Cabinets", "/kitchen-cabinets"],
        ["Media Walls & Cladding", "/media-walls"],
        ["Bespoke Furniture", "/furniture"],
        ["Wood Varieties & Timber Library", "/wood-varieties"],
        ["Multi-Room BoQ Schedule", "/boq"],
        ["Craftsmanship & Atelier", "/craftsmanship"],
      ],
    },
    projects: {
      title: "Commissions & Heritage",
      description: "Verified architectural installations across Pakistan, Saudi Arabia, the UAE and overseas.",
      links: [
        ["Completed Projects Gallery", "/projects"],
        ["Before & After Transformations", "/projects#transformations"],
        ["Workshop & Manufacturing Video", "/craftsmanship#videos"],
        ["About INSPIRE INTERIORS", "/story"],
        ["Book Site Laser Measurement", "/book-measurement"],
        ["Frequently Asked Questions", "/faq"],
      ],
    },
  };

  const languages = [
    { code: "en", label: "English", flag: "🇬🇧" },
    { code: "ur", label: "اردو", flag: "🇵🇰" },
    { code: "ar", label: "العربية", flag: "🇸🇦" },
  ];

  const currencies = [
    { code: "PKR", label: "PKR · Pakistan", symbol: "Rs" },
    { code: "SAR", label: "SAR · Saudi Arabia", symbol: "SAR" },
    { code: "AED", label: "AED · United Arab Emirates", symbol: "AED" },
    { code: "USD", label: "USD · International", symbol: "$" },
  ];

  return (
    <header
      style={{ top: announcementVisible && !scrolled ? "36px" : "0px" }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? "glass-strong shadow-[0_12px_45px_rgba(0,0,0,.45)]" : "bg-gradient-to-b from-[#100B08]/90 via-[#17110E]/70 to-transparent"
        }`}
    >
      {/* Top Architectural Utility Bar */}
      <div
        className={`header-utility hidden md:flex items-center justify-between text-[10.5px] tracking-[.18em] uppercase px-6 lg:px-10 border-b border-white/5 transition-all duration-500 ${scrolled ? "h-0 overflow-hidden opacity-0 border-none" : "h-9 opacity-90"
          }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse" />
          <span className="text-cream/80">
            {t.consultation_title} — Pakistan · Saudi Arabia · UAE · Export
          </span>
        </div>

        <div className="flex items-center gap-6">
          {/* Market / Region Switcher */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 hover:text-gold transition-colors text-cream/90">
              <span className="text-gold">Market:</span>
              <span>{region?.name || "Global / UAE"}</span>
              <span className="text-[8px] text-gold/70">▾</span>
            </button>
            <div className="absolute right-0 top-full mt-1 glass-strong rounded-xl p-2.5 hidden group-hover:block min-w-[220px] shadow-2xl border border-[#C5A059]/30 z-50">
              <p className="text-[9px] tracking-[.25em] text-gold/80 px-2.5 py-1 uppercase">Select Regional Hub</p>
              {regions.map((r) => (
                <button
                  key={r.code}
                  onClick={() => {
                    setRegion(r.code);
                    if (r.currency) setCurrency(r.currency);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-[11px] hover:bg-white/5 hover:text-gold transition-colors flex items-center justify-between ${region?.code === r.code ? "text-gold font-semibold bg-white/5" : "text-cream/80"
                    }`}
                >
                  <span>{r.name}</span>
                  <span className="text-[10px] text-gold/70">{r.currency}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Currency Switcher */}
          <div className="relative group">
            <button className="flex items-center gap-1 hover:text-gold transition-colors text-cream/90 font-mono">
              <span className="text-gold font-semibold">{activeCurrency}</span>
              <span className="text-[8px] text-gold/70">▾</span>
            </button>
            <div className="absolute right-0 top-full mt-1 glass-strong rounded-xl p-2 hidden group-hover:block min-w-[170px] shadow-2xl border border-[#C5A059]/30 z-50">
              <p className="text-[9px] tracking-[.25em] text-gold/80 px-2.5 py-1 uppercase">Currency</p>
              {currencies.map((c) => (
                <button
                  key={c.code}
                  onClick={() => setCurrency(c.code)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-[11px] hover:bg-white/5 hover:text-gold transition-colors flex items-center justify-between ${activeCurrency === c.code ? "text-gold font-semibold bg-white/5" : "text-cream/80"
                    }`}
                >
                  <span>{c.code}</span>
                  <span className="text-cream/40 text-[10px]">{c.symbol}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Language Switcher */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 hover:text-gold transition-colors text-cream/90">
              <span>{languages.find((l) => l.code === currentLang)?.label || "English"}</span>
              <span className="text-[8px] text-gold/70">▾</span>
            </button>
            <div className="absolute right-0 top-full mt-1 glass-strong rounded-xl p-2 hidden group-hover:block min-w-[130px] shadow-2xl border border-[#C5A059]/30 z-50">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-[11px] hover:bg-white/5 hover:text-gold transition-colors flex items-center gap-2 ${currentLang === l.code ? "text-gold font-semibold bg-white/5" : "text-cream/80"
                    }`}
                >
                  <span>{l.flag}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Luxury Navigation Bar */}
      <div className="header-main flex items-center justify-between px-3 sm:px-5 lg:px-10 h-16 md:h-[74px]">
        {/* Brand Logo & Monogram */}
        <Link href="/" className="header-brand hover:opacity-95 transition-opacity min-w-0 pr-2">
          <BrandLogoHorizontal variant="gold" withTagline={true} />
        </Link>

        {/* Desktop Primary Nav */}
        <nav className="header-primary-nav hidden min-[1600px]:flex items-center text-[11.5px] tracking-[.18em] uppercase">
          <div onMouseEnter={() => enter("doors")} onMouseLeave={leave} className="relative py-3">
            <Link
              href="/doors"
              className={`hover:text-gold transition-colors flex items-center gap-1 ${mega === "doors" || pathname?.startsWith("/doors") ? "text-gold font-semibold" : "text-cream/90"
                }`}
            >
              <span>{t.nav_doors}</span>
              <span className="text-[8px] opacity-60">▾</span>
            </Link>
          </div>

          <div onMouseEnter={() => enter("woodwork")} onMouseLeave={leave} className="relative py-3">
            <Link
              href="/kitchen-cabinets"
              className={`hover:text-gold transition-colors flex items-center gap-1 ${mega === "woodwork" ? "text-gold font-semibold" : "text-cream/90"
                }`}
            >
              <span>Woodwork &amp; Living</span>
              <span className="text-[8px] opacity-60">▾</span>
            </Link>
          </div>

          <Link
            href="/calculator"
            className={`hover:text-gold transition-colors py-3 flex items-center gap-1.5 ${pathname === "/calculator" ? "text-gold font-semibold" : "text-cream/90"
              }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gold" />
            <span>{t.nav_calculator}</span>
          </Link>

          <Link
            href="/visualizer"
            className={`hover:text-gold transition-colors py-3 ${pathname === "/visualizer" ? "text-gold font-semibold" : "text-cream/90"
              }`}
          >
            {t.nav_visualizer}
          </Link>

          <Link
            href="/boq"
            className={`hover:text-gold transition-colors py-3 relative ${pathname === "/boq" ? "text-gold font-semibold" : "text-cream/90"
              }`}
          >
            <span>{t.nav_boq}</span>
            {boqCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-gold text-espresso text-[9px] font-bold">
                {boqCount}
              </span>
            )}
          </Link>

          <div onMouseEnter={() => enter("projects")} onMouseLeave={leave} className="relative py-3">
            <Link
              href="/projects"
              className={`hover:text-gold transition-colors flex items-center gap-1 ${mega === "projects" || pathname === "/projects" ? "text-gold font-semibold" : "text-cream/90"
                }`}
            >
              <span>{t.nav_projects}</span>
              <span className="text-[8px] opacity-60">▾</span>
            </Link>
          </div>

          <Link
            href="/wood-varieties"
            className={`hover:text-gold transition-colors py-3 ${pathname === "/wood-varieties" ? "text-gold font-semibold" : "text-cream/90"
              }`}
          >
            {t.nav_wood_library}
          </Link>

          <Link
            href="/shop"
            className={`hover:text-gold transition-colors py-3 ${pathname === "/shop" ? "text-gold font-semibold" : "text-cream/90"
              }`}
          >
            Catalog
          </Link>
        </nav>

        {/* Mega Menu Overlay */}
        {mega && MEGA_MENUS[mega] && (
          <div
            onMouseEnter={() => enter(mega)}
            onMouseLeave={leave}
            className="header-mega-menu absolute right-28 top-[calc(100%+10px)] w-[680px] glass-strong rounded-3xl p-8 shadow-2xl border border-[#C5A059]/30 animate-[fadeDown_.25s_ease] z-50 backdrop-blur-2xl"
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-4 mb-5">
              <div>
                <p className="eyebrow text-gold">{MEGA_MENUS[mega].title}</p>
                <p className="text-xs text-cream/70 mt-1 max-w-md">{MEGA_MENUS[mega].description}</p>
              </div>
              <span className="text-[10px] tracking-[.2em] uppercase text-gold/80 px-2.5 py-1 rounded-full border border-gold/30">
                Inspire Atelier
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              {MEGA_MENUS[mega].links.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  className="group flex items-center justify-between text-sm py-2 border-b border-white/5 hover:text-gold hover:border-gold/40 transition-colors"
                >
                  <span className="font-serif text-cream/90 group-hover:text-gold transition-colors">{label}</span>
                  <span className="text-gold/40 group-hover:text-gold group-hover:translate-x-1 transition-all text-xs">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Action icons & CTA */}
        <div className="header-actions flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
          {/* Search Button */}
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="p-2 hover:text-gold transition-colors text-cream/90"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 hover:text-gold transition-colors hidden sm:block text-cream/90"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 21C7 16.5 3 13 3 8.8 3 6 5.2 4 7.8 4c1.7 0 3.3.9 4.2 2.3C13 4.9 14.6 4 16.2 4 18.8 4 21 6 21 8.8c0 4.2-4 7.7-9 12.2z" />
            </svg>
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold text-espresso text-[9px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* BoQ Shortcut */}
          <Link
            href="/boq"
            aria-label="Bill of Quantities"
            className="relative p-2 hover:text-gold transition-colors hidden md:block text-cream/90"
            title="Project Bill of Quantities"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
            </svg>
            {boqCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E8C995] text-espresso text-[9px] font-bold flex items-center justify-center">
                {boqCount}
              </span>
            )}
          </Link>

          {/* Cart Drawer Button */}
          <button
            onClick={() => setCartOpen(true)}
            aria-label="Cart"
            className="relative p-2 hover:text-gold transition-colors text-cream/90"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 7h12l-1 13H7L6 7z" />
              <path d="M9 7a3 3 0 016 0" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold text-espresso text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {/* Account */}
          <Link
            href="/account"
            aria-label="Account"
            className="p-2 hover:text-gold transition-colors hidden sm:block text-cream/90"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </Link>
          <CustomerNotificationBell />

          {/* Master Measurement Booking CTA */}
          <Link
            href="/book-measurement"
            className="btn btn-gold hidden min-[1920px]:inline-flex !py-2.5 !px-5 !text-[10px] tracking-[.18em]"
          >
            {t.nav_book}
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobile(!mobile)}
            className="min-[1600px]:hidden p-2 text-cream"
            aria-label="Open mobile menu"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8">
              {mobile ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobile && (
        <div className="min-[1600px]:hidden glass-strong border-t border-white/10 px-6 py-6 max-h-[82vh] overflow-y-auto space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="eyebrow text-gold">Navigation &amp; Services</span>
            <div className="flex gap-2 text-xs">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={`px-2 py-1 rounded ${currentLang === l.code ? "bg-gold text-espresso font-bold" : "text-cream/70"}`}
                >
                  {l.code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-white/10 pb-4">
            <button type="button" onClick={() => setSearchOpen(true)} className="rounded-lg border border-white/10 px-3 py-2 text-left text-xs text-cream/90">
              Search products
            </button>
            <button type="button" onClick={() => setCartOpen(true)} className="rounded-lg border border-white/10 px-3 py-2 text-left text-xs text-cream/90">
              Cart ({cartCount})
            </button>
            <Link href="/wishlist" className="rounded-lg border border-white/10 px-3 py-2 text-left text-xs text-cream/90">
              Wishlist ({wishlist.length})
            </Link>
            <Link href="/account" className="rounded-lg border border-white/10 px-3 py-2 text-left text-xs text-cream/90">
              My account
            </Link>
            <Link href="/boq" className="rounded-lg border border-white/10 px-3 py-2 text-left text-xs text-cream/90">
              Project BoQ ({boqCount})
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="min-w-0 text-[10px] uppercase tracking-wider text-cream/60">
              Market
              <select
                aria-label="Select market"
                value={region?.code || ""}
                onChange={(event) => {
                  const selectedRegion = regions.find((item) => item.code === event.target.value);
                  if (selectedRegion) {
                    setRegion(selectedRegion.code);
                    if (selectedRegion.currency) setCurrency(selectedRegion.currency);
                  }
                }}
                className="mt-1 block w-full rounded-lg border border-white/10 bg-[#21150F] px-2 py-2 text-xs text-cream"
              >
                <option value="" disabled>Select market</option>
                {regions.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-[10px] uppercase tracking-wider text-cream/60">
              Currency
              <select
                aria-label="Select currency"
                value={activeCurrency}
                onChange={(event) => setCurrency(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-white/10 bg-[#21150F] px-2 py-2 text-xs text-cream"
              >
                {currencies.map((item) => <option key={item.code} value={item.code}>{item.code}</option>)}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-1">
            {[
              ["Main Entrance & Interior Doors", "/doors"],
              ["Kitchen Cabinets & Millwork", "/kitchen-cabinets"],
              ["Media Walls & Wall Paneling", "/media-walls"],
              ["Bespoke Furniture", "/furniture"],
              ["Live Woodwork Price Calculator", "/calculator"],
              ["3D Architectural Visualizer", "/visualizer"],
              ["Multi-Room BoQ Schedule", "/boq"],
              ["Wood Varieties Library", "/wood-varieties"],
              ["Completed Projects Gallery", "/projects"],
              ["Craftsmanship & Atelier Videos", "/craftsmanship"],
              ["Catalog & All Pieces", "/shop"],
              ["Book Laser Measurement", "/book-measurement"],
              ["Track Order & Production", "/track"],
              ["About INSPIRE INTERIORS", "/story"],
              ["Contact & Showroom Map", "/contact"],
              ["FAQ", "/faq"],
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="block py-2.5 px-3 rounded-lg border-b border-white/5 font-serif text-base text-cream/90 hover:text-gold hover:bg-white/5 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            <Link href="/book-measurement" className="btn btn-gold w-full text-center">
              {t.nav_book}
            </Link>
            <Link href="/boq" className="btn btn-outline w-full text-center">
              View Project BoQ ({boqCount})
            </Link>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </header>
  );
}
