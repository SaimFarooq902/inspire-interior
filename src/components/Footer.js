"use client";
import Link from "next/link";
import { BrandLogoHorizontal } from "./BrandLogo";

export default function Footer() {
  const year = new Date().getFullYear();

  const cols = [
    {
      title: "Woodwork & Doors",
      links: [
        ["Main Entrance Doors", "/doors?type=entrance"],
        ["Interior Room Doors", "/doors?type=interior"],
        ["Carved Wooden Portals", "/doors?type=carved"],
        ["Kitchen Cabinets & Pantries", "/kitchen-cabinets"],
        ["Media Walls & Cladding", "/media-walls"],
        ["Custom Furniture & Desks", "/furniture"],
      ],
    },
    {
      title: "Interactive Systems",
      links: [
        ["Live Price Calculator", "/calculator"],
        ["3D Finish Visualizer", "/visualizer"],
        ["Multi-Room BoQ Schedule", "/boq"],
        ["Wood Varieties Library", "/wood-varieties"],
        ["Book Laser Measurement", "/book-measurement"],
        ["Track Order & Production", "/track"],
      ],
    },
    {
      title: "Atelier & Heritage",
      links: [
        ["About INSPIRE INTERIORS", "/story"],
        ["Completed Projects Gallery", "/projects"],
        ["Craftsmanship & Videos", "/craftsmanship"],
        ["Frequently Asked Questions", "/faq"],
        ["Showroom & Contact", "/contact"],
        ["Admin Command Center", "/admin"],
      ],
    },
    {
      title: "Regional Operations",
      links: [
        ["Pakistan Operations (PKR)", "/pk"],
        ["Saudi Arabia Projects (SAR)", "/sa"],
        ["United Arab Emirates (AED)", "/uae"],
        ["International Orders (USD)", "/intl"],
        ["Privacy Policy & Legal", "/privacy"],
        ["Terms of Custom Order", "/terms"],
      ],
    },
  ];

  return (
    <footer id="contact" className="bg-[#100B08] border-t border-white/10 pt-16 pb-8 px-5 sm:px-6 lg:px-10 text-[#F7F3EE]">
      <div className="footer-grid max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-8 lg:gap-10 mb-14">
        {/* Brand identity */}
        <div className="footer-brand sm:col-span-2 lg:col-span-1 xl:col-span-2 min-w-0">
          <Link href="/" className="inline-block mb-4 max-w-full">
            <BrandLogoHorizontal variant="gold" withTagline={true} />
          </Link>
          <p className="text-xs text-cream/70 leading-relaxed mt-3">
            Handcrafting architectural solid doors, kitchens, wardrobes, and bespoke living spaces across Pakistan, Saudi Arabia, the United Arab Emirates, and internationally.
          </p>

          <div className="mt-5 space-y-1.5 text-xs text-cream/60">
            <p className="flex items-center gap-2">
              <span className="text-gold">Atelier:</span> Al Quoz Industrial 3, Dubai, UAE
            </p>
            <p className="flex items-center gap-2">
              <span className="text-gold">Call:</span> +966501967501
            </p>
            <p className="flex items-center gap-2">
              <span className="text-gold">Direct:</span> hello@inspireinteriors.ae
            </p>
          </div>

          <div className="flex gap-3 mt-5">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="glass w-9 h-9 rounded-full flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                <path d="M12 2c2.7 0 3 0 4.1.1 2.7.1 4.7 2 4.8 4.8.1 1 .1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-2 4.7-4.8 4.8-1 .1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4.7-2-4.8-4.8C3 15 3 14.7 3 12s0-3 .1-4.1C3.2 5.2 5.1 3.2 7.9 3.1 9 3 9.3 3 12 3zm0 3.5A6.5 6.5 0 1012 18.5 6.5 6.5 0 0012 5.5zm0 10.7a4.2 4.2 0 110-8.4 4.2 4.2 0 010 8.4zm6.8-11a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="glass w-9 h-9 rounded-full flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V11H8.2v3h2.3v7h3z" />
              </svg>
            </a>
            <a
              href="https://wa.me/966501967501"
              target="_blank"
              rel="noreferrer"
              className="glass w-9 h-9 rounded-full flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
              aria-label="WhatsApp"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5.1-1.3A10 10 0 1012 2zm5.4 14.1c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1a12.9 12.9 0 01-5.8-5.1c-.5-.9-.8-1.7-.8-2.4 0-.7.4-1.4.7-1.7.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2c.1.2.1.4 0 .6l-.4.6c-.1.2-.3.4-.1.7.2.4.9 1.5 2 2.4 1.3 1.2 2.4 1.5 2.8 1.7.3.2.5.1.7-.1l.7-.9c.2-.2.4-.3.6-.2l1.9.9c.3.2.4.3.4.5s0 .9-.6 1.8z" />
              </svg>
            </a>
          </div>
        </div>

        {/* 4 columns */}
        {cols.map((col) => (
          <div key={col.title}>
            <p className="eyebrow mb-4 text-[#C5A059]">{col.title}</p>
            <ul className="space-y-2.5">
              {col.links.map(([l, h]) => (
                <li key={l}>
                  <Link href={h} className="text-xs text-cream/70 hover:text-gold transition-colors block py-0.5">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-3 text-[11px] tracking-wider text-cream/40">
        <span>© {year} INSPIRE INTERIORS L.L.C — Architectural Woodwork &amp; Bespoke Living. All Rights Reserved.</span>
        <span>Pakistan · Saudi Arabia · United Arab Emirates · International Export</span>
      </div>
    </footer>
  );
}
