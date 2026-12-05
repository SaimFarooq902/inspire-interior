"use client";
import { useState } from "react";
import { captureAttribution } from "@/lib/attribution";
import { useStore } from "./StoreProvider";

export default function WhatsAppButton({ phone }) {
  const { region, activeCurrency, toast } = useStore();
  const [open, setOpen] = useState(false);
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quickForm, setQuickForm] = useState({
    name: "",
    phone: "",
    city: "",
    scope: "Main Entrance Door",
    notes: "",
  });

  const rawNum = "+966501967501";

  const handleStructuredEnquiry = async (e) => {
    e.preventDefault();
    if (!quickForm.name || !quickForm.phone) {
      toast("Please provide your name and phone number");
      return;
    }

    setSubmitting(true);
    let leadRef = "";
    try {
      const payload = {
        kind: "whatsapp_enquiry",
        name: quickForm.name,
        email: `${quickForm.phone.replace(/[^0-9]/g, "")}@whatsapp.inspire`,
        phone: quickForm.phone,
        country: region?.name || "Global",
        city: quickForm.city || region?.name || "Hub",
        message: `Direct WhatsApp Lead: ${quickForm.scope}. Notes: ${quickForm.notes}`,
        productInterest: quickForm.scope,
        ...captureAttribution(),
      };

      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) {
        leadRef = `REF-L${data.leadId}`;
      }
    } catch {
      // Keep going to WhatsApp even if backend is temporarily disconnected
    } finally {
      setSubmitting(false);
    }

    // Build structured WhatsApp message
    const msg =
      `*INSPIRE INTERIORS — DIRECT ATELIER ENQUIRY*\n` +
      (leadRef ? `Reference: *${leadRef}*\n` : "") +
      `Client: ${quickForm.name}\n` +
      `Phone: ${quickForm.phone}\n` +
      `Location: ${quickForm.city || region?.name || "UAE"}\n` +
      `Scope: ${quickForm.scope}\n` +
      `Currency: ${activeCurrency}\n` +
      (quickForm.notes ? `Details: ${quickForm.notes}\n` : "") +
      `----------------------------------------\n` +
      `Requesting technical consultation & timber sample verification.`;

    window.open(`https://wa.me/${rawNum}?text=${encodeURIComponent(msg)}`, "_blank");
    setShowQuickModal(false);
    setOpen(false);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-[65]">
        {open && (
          <div className="glass-strong rounded-2xl p-4 mb-3 w-72 shadow-2xl border border-[#C5A059]/30 animate-[fadeDown_.2s_ease]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-serif text-sm text-cream font-medium">INSPIRE INTERIORS</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-xs text-cream/70 mb-3">
              Master Joiners Online · Pakistan, Saudi Arabia &amp; UAE Hubs
            </p>
            <div className="space-y-2 text-xs">
              <button
                onClick={() => {
                  setShowQuickModal(true);
                  setOpen(false);
                }}
                className="w-full text-left block glass rounded-xl px-3 py-2 hover:border-gold hover:text-gold transition-colors font-medium text-cream"
              >
                💬 Structured Quote via WhatsApp
              </button>
              <a
                href={`https://wa.me/${rawNum}?text=${encodeURIComponent("Hello INSPIRE INTERIORS, I would like to book a site laser measurement survey.")}`}
                target="_blank"
                rel="noreferrer"
                className="block glass rounded-xl px-3 py-2 hover:border-gold hover:text-gold transition-colors text-cream/80"
              >
                📐 Book Laser Measurement
              </a>
              <a
                href={`https://wa.me/${rawNum}?text=${encodeURIComponent("Hello INSPIRE INTERIORS, I have an architectural drawing / PDF for a custom woodwork quotation.")}`}
                target="_blank"
                rel="noreferrer"
                className="block glass rounded-xl px-3 py-2 hover:border-gold hover:text-gold transition-colors text-cream/80"
              >
                📁 Submit Drawing for Pricing
              </a>
            </div>
          </div>
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Contact via WhatsApp"
          className="w-13 h-13 p-3 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-transform border border-white/20"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
            <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5.1-1.3A10 10 0 1012 2zm5.4 14.1c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1a12.9 12.9 0 01-5.8-5.1c-.5-.9-.8-1.7-.8-2.4 0-.7.4-1.4.7-1.7.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2c.1.2.1.4 0 .6l-.4.6c-.1.2-.3.4-.1.7.2.4.9 1.5 2 2.4 1.3 1.2 2.4 1.5 2.8 1.7.3.2.5.1.7-.1l.7-.9c.2-.2.4-.3.6-.2l1.9.9c.3.2.4.3.4.5s0 .9-.6 1.8z" />
          </svg>
        </button>
      </div>

      {/* Structured WhatsApp Enquiry Modal */}
      {showQuickModal && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto p-4 bg-black/75 backdrop-blur-md"
          onClick={() => setShowQuickModal(false)}
        >
          <div
            className="glass-strong rounded-3xl p-5 sm:p-6 lg:p-8 max-w-lg w-full max-h-[calc(100dvh-2rem)] overflow-y-auto border border-[#C5A059]/40 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowQuickModal(false)}
              className="absolute top-4 right-5 text-xl text-cream/60 hover:text-gold"
            >
              ✕
            </button>
            <p className="eyebrow text-gold mb-1">Direct Master Joiner Connection</p>
            <h3 className="font-serif text-2xl text-cream mb-2">WhatsApp Structured Quotation</h3>
            <p className="text-xs text-cream/70 mb-5 leading-relaxed">
              Submitting registers your enquiry in our CRM system with a unique tracking code, and immediately opens WhatsApp with all your specifications filled in.
            </p>

            <form onSubmit={handleStructuredEnquiry} className="space-y-3">
              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={quickForm.name}
                  onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                  placeholder="Architect / Client Name"
                  className="field text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={quickForm.phone}
                    onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })}
                    placeholder="+966501967501"
                    className="field text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">City / Location</label>
                  <input
                    type="text"
                    value={quickForm.city}
                    onChange={(e) => setQuickForm({ ...quickForm, city: e.target.value })}
                    placeholder="e.g. Dubai, Riyadh, Lahore"
                    className="field text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Commission Type</label>
                <select
                  value={quickForm.scope}
                  onChange={(e) => setQuickForm({ ...quickForm, scope: e.target.value })}
                  className="field text-xs"
                >
                  <option value="Main Entrance Solid Wood Door">Main Entrance Solid Wood Door</option>
                  <option value="Interior Acoustic Doors Package">Interior Acoustic Doors Package</option>
                  <option value="Custom Luxury Kitchen Cabinetry">Custom Luxury Kitchen Cabinetry</option>
                  <option value="Media Wall & Architectural Cladding">Media Wall &amp; Architectural Cladding</option>
                  <option value="Full Villa Turnkey Millwork Scope">Full Villa Turnkey Millwork Scope</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Estimated Dimensions / Notes</label>
                <textarea
                  rows={2}
                  value={quickForm.notes}
                  onChange={(e) => setQuickForm({ ...quickForm, notes: e.target.value })}
                  placeholder="e.g. Width 120cm x Height 260cm, Burma Teak finish..."
                  className="field text-xs"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-gold flex-1 text-center text-xs uppercase tracking-wider font-semibold disabled:opacity-60"
                >
                  {submitting ? "Registering Lead..." : "Open WhatsApp with Quote"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
