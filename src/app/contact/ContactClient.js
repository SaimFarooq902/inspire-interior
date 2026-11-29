"use client";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { captureAttribution } from "@/lib/attribution";
import { trackEvent } from "@/components/MetaPixel";

export default function ContactClient({ info }) {
  const { toast, region } = useStore();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (kind) => async (e) => {
    e.preventDefault();
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.target));
    const attr = captureAttribution();
    const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, kind, ...attr, regionCode: region?.code || "", country: region?.name || "" }) });
    if (r.ok) {
      trackEvent("Lead", { content_name: kind, ...attr.utm });
      setSent(true); toast(kind === "consultation" ? "Consultation requested — we'll call you within 24h" : "Message received — we reply within one business day");
    } else toast("Please complete all fields");
    setBusy(false);
  };

  return (
    <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12">
      {/* Info column */}
      <div className="space-y-8">
        <div className="glass rounded-3xl p-8">
          <p className="eyebrow mb-4">Reach the Atelier</p>
          <dl className="space-y-4 text-sm">
            <div><dt className="text-cream/45 text-xs tracking-[.2em] uppercase">Phone</dt><dd className="mt-0.5">{info.phone || "+971 4 000 0000"}</dd></div>
            <div><dt className="text-cream/45 text-xs tracking-[.2em] uppercase">Email</dt><dd className="mt-0.5">{info.email || "hello@inspireinteriors.ae"}</dd></div>
            <div><dt className="text-cream/45 text-xs tracking-[.2em] uppercase">Workshop & Showroom</dt><dd className="mt-0.5">{info.address || "Al Quoz Industrial 3, Dubai, UAE"}</dd></div>
            <div><dt className="text-cream/45 text-xs tracking-[.2em] uppercase">Hours</dt><dd className="mt-0.5">Sat–Thu 9:00–19:00 · Fri closed</dd></div>
          </dl>
          <a href={`https://wa.me/${(info.phone || "+97140000000").replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" className="btn btn-gold w-full mt-6">WhatsApp Us</a>
        </div>
        <div className="glass rounded-3xl overflow-hidden">
          <iframe title="Workshop location" className="w-full h-64 grayscale-[.4]" loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=55.15%2C25.10%2C55.32%2C25.24&layer=mapnik" />
        </div>
      </div>

      {/* Forms */}
      <div className="space-y-6">
        <form onSubmit={submit("consultation")} className="glass rounded-3xl p-8">
          <p className="eyebrow mb-4">Book a Design Consultation</p>
          {sent ? <p className="text-gold font-serif text-lg py-6 text-center">Request received. Our design director will contact you. ✦</p> : (
            <>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <input required name="name" placeholder="Full name" className="field" />
                <input required name="email" type="email" placeholder="Email" className="field" />
                <input name="phone" placeholder="Phone / WhatsApp" className="field" />
                <input name="project" placeholder="Project type (villa, apartment…)" className="field" />
              </div>
              <textarea name="message" rows={3} placeholder="Tell us about your project" className="field mb-4" />
              <button disabled={busy} className="btn btn-gold w-full">{busy ? "Sending…" : "Request Consultation"}</button>
            </>
          )}
        </form>
        <form onSubmit={submit("contact")} className="glass rounded-3xl p-8">
          <p className="eyebrow mb-4">General Inquiry</p>
          {sent ? <p className="text-cream/60 text-sm">Thank you — check your inbox for our reply.</p> : (
            <>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <input required name="name" placeholder="Name" className="field" />
                <input required name="email" type="email" placeholder="Email" className="field" />
              </div>
              <textarea required name="message" rows={3} placeholder="Your message" className="field mb-4" />
              <button disabled={busy} className="btn btn-outline w-full">Send Message</button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
