"use client";
import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();
  const cols = [
    { title: "Collections", links: [["Doors", "/shop?category=doors"], ["Furniture", "/shop?category=furniture"], ["Kitchens", "/shop?category=kitchens"], ["Wardrobes", "/shop?category=wardrobes"]] },
    { title: "Atelier", links: [["Our Story", "/story"], ["Projects", "/shop"], ["Materials", "/#materials"], ["Contact", "/#contact"]] },
    { title: "Client Care", links: [["My Account", "/account"], ["Track Order", "/track"], ["Wishlist", "/wishlist"], ["Contact", "/contact"]] },
    { title: "Experience", links: [["Customizer", "/customizer"], ["Materials", "/materials"], ["Projects", "/projects"], ["Atelier Story", "/story"]] },
  ];
  return (
    <footer id="contact" className="bg-[#100B08] border-t border-white/10 pt-16 pb-8 px-6 lg:px-10">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-10 mb-14">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-full border border-gold/60 flex items-center justify-center font-serif text-gold text-xl">I</span>
            <div>
              <p className="font-serif text-xl">Inspire Interiors</p>
              <p className="text-[9px] tracking-[.3em] uppercase text-gold/80">Dubai · Est. 2009</p>
            </div>
          </div>
          <p className="text-sm text-cream/60 leading-relaxed">Bespoke doors, kitchens, wardrobes and furniture for the UAE's most distinguished homes.</p>
          <div className="flex gap-3 mt-5">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="glass w-9 h-9 rounded-full flex items-center justify-center hover:border-gold transition-colors" aria-label="Instagram">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M12 2c2.7 0 3 0 4.1.1 2.7.1 4.7 2 4.8 4.8.1 1 .1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-2 4.7-4.8 4.8-1 .1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4.7-2-4.8-4.8C3 15 3 14.7 3 12s0-3 .1-4.1C3.2 5.2 5.1 3.2 7.9 3.1 9 3 9.3 3 12 3zm0 3.5A6.5 6.5 0 1012 18.5 6.5 6.5 0 0012 5.5zm0 10.7a4.2 4.2 0 110-8.4 4.2 4.2 0 010 8.4zm6.8-11a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="glass w-9 h-9 rounded-full flex items-center justify-center hover:border-gold transition-colors" aria-label="Facebook">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V11H8.2v3h2.3v7h3z" /></svg>
            </a>
          </div>
        </div>
        {cols.map(col => (
          <div key={col.title}>
            <p className="eyebrow mb-4">{col.title}</p>
            <ul className="space-y-2.5">
              {col.links.map(([l, h]) => <li key={l}><Link href={h} className="text-sm text-cream/65 hover:text-gold transition-colors">{l}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between gap-3 text-[11px] tracking-wider text-cream/40">
        <span>© {year} Inspire Interiors L.L.C — Al Quoz Industrial 3, Dubai, UAE</span>
        <span>Crafted with precision in Dubai</span>
      </div>
    </footer>
  );
}
