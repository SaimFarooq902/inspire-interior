"use client";
import { useState } from "react";

export default function WhatsAppButton({ phone }) {
  const [open, setOpen] = useState(false);
  const num = (phone || "+97140000000").replace(/[^0-9]/g, "");
  return (
    <div className="fixed bottom-6 right-6 z-[65]">
      {open && (
        <div className="glass-strong rounded-2xl p-4 mb-3 w-64 shadow-2xl">
          <p className="text-sm mb-2">Hello 👋 How can we help?</p>
          <div className="space-y-2 text-xs">
            <a href={`https://wa.me/${num}?text=${encodeURIComponent("Hello Inspire Interiors, I'd like a product inquiry.")}`} target="_blank" rel="noreferrer" className="block glass rounded-xl px-3 py-2 hover:border-gold transition-colors">Product inquiry</a>
            <a href={`https://wa.me/${num}?text=${encodeURIComponent("Hello Inspire Interiors, I'd like to book a design consultation.")}`} target="_blank" rel="noreferrer" className="block glass rounded-xl px-3 py-2 hover:border-gold transition-colors">Book consultation</a>
            <a href={`https://wa.me/${num}?text=${encodeURIComponent("Hello Inspire Interiors, I need a custom quotation.")}`} target="_blank" rel="noreferrer" className="block glass rounded-xl px-3 py-2 hover:border-gold transition-colors">Custom quotation</a>
          </div>
        </div>
      )}
      <button onClick={() => setOpen(o => !o)} aria-label="WhatsApp"
        className="w-12 h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform">
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5.1-1.3A10 10 0 1012 2zm5.4 14.1c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1a12.9 12.9 0 01-5.8-5.1c-.5-.9-.8-1.7-.8-2.4 0-.7.4-1.4.7-1.7.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2c.1.2.1.4 0 .6l-.4.6c-.1.2-.3.4-.1.7.2.4.9 1.5 2 2.4 1.3 1.2 2.4 1.5 2.8 1.7.3.2.5.1.7-.1l.7-.9c.2-.2.4-.3.6-.2l1.9.9c.3.2.4.3.4.5s0 .9-.6 1.8z" /></svg>
      </button>
    </div>
  );
}
