"use client";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { captureAttribution } from "@/lib/attribution";
import Link from "next/link";

export default function BookMeasurementPage() {
  const { toast } = useStore();
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    email: "",
    country: "United Arab Emirates",
    city: "Dubai",
    address: "",
    projectType: "Full Villa Interior & Doors",
    preferredDate: "",
    preferredTime: "Morning (10:00 AM - 1:00 PM)",
    notes: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast("Please provide your name and phone number");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        kind: "measurement_booking",
        name: form.name,
        email: form.email || `${form.phone.replace(/[^0-9]/g, "")}@measurement.inspire`,
        phone: form.phone,
        country: form.country,
        city: form.city,
        message: `Measurement Booking: ${form.projectType} on ${form.preferredDate} (${form.preferredTime}). Address: ${form.address}. WhatsApp: ${form.whatsapp || form.phone}. Notes: ${form.notes}`,
        productInterest: form.projectType,
        ...captureAttribution(),
      };

      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.ok) {
        setConfirmed(data.leadId);
        toast("Measurement booking registered successfully");
      } else {
        toast("Failed to register booking. Please contact us via WhatsApp.");
      }
    } catch {
      toast("Network error. Please try again or message via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppBooking = () => {
    const text = encodeURIComponent(
      `Hello INSPIRE INTERIORS,\n\nI would like to book a site measurement and consultation:\n` +
      `• Name: ${form.name || "Client"}\n` +
      `• Phone: ${form.phone || ""}\n` +
      `• Location: ${form.city}, ${form.country} (${form.address || "Pending"})\n` +
      `• Project: ${form.projectType}\n` +
      `• Preferred Schedule: ${form.preferredDate || "Earliest"} (${form.preferredTime})\n` +
      `• Notes: ${form.notes || "None"}\n\n` +
      `Please confirm surveyor availability and timber sample box.`
    );
    window.open(`https://wa.me/966501967501?text=${text}`, "_blank");
  };

  return (
    <div className="measurement-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <p className="eyebrow text-gold mb-2">Technical Site Service</p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cream tracking-tight">
            Book Site Measurement &amp; <em className="gold-text not-italic">Consultation</em>
          </h1>
          <p className="text-xs sm:text-sm text-cream/70 mt-3 leading-relaxed">
            Our technical site surveyor visits your location with precision laser distance meters, spirit levels, and physical timber finish swatches to inspect structural openings and subframe alignments.
          </p>
        </div>

        {confirmed ? (
          <div className="measurement-page__confirmation glass-strong rounded-3xl p-10 border border-emerald-500/40 text-center space-y-4 max-w-2xl mx-auto shadow-2xl">
            <span className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-300 text-3xl flex items-center justify-center mx-auto">
              ✓
            </span>
            <h2 className="font-serif text-3xl text-cream">Measurement Appointment Registered</h2>
            <p className="text-xs text-cream/70 leading-relaxed max-w-md mx-auto">
              Thank you, <strong>{form.name}</strong>. Your site survey request has been recorded in our dispatch system (Lead #{confirmed}). A technical coordinator will call you to confirm gate access and timing.
            </p>
            <div className="measurement-page__confirmation-actions pt-4 flex justify-center gap-3">
              <button
                onClick={handleWhatsAppBooking}
                className="btn btn-gold text-xs uppercase tracking-wider"
              >
                Send Confirmation to WhatsApp
              </button>
              <Link href="/" className="btn btn-outline text-xs uppercase tracking-wider">
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
            <form
              onSubmit={handleSubmit}
              className="glass-strong rounded-3xl p-6 lg:p-8 space-y-4 border border-white/10"
            >
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your Full Name"
                    className="field text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+966501967501"
                    className="field text-xs"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">WhatsApp Number</label>
                  <input
                    type="tel"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="If different from phone"
                    className="field text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@domain.com"
                    className="field text-xs"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">Country</label>
                  <select
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="field text-xs"
                  >
                    <option value="United Arab Emirates">United Arab Emirates</option>
                    <option value="Pakistan">Pakistan</option>
                    <option value="Saudi Arabia">Saudi Arabia</option>
                    <option value="Other International">Other International</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">City / Region</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Dubai, Riyadh, Lahore"
                    className="field text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Site / Project Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Villa Number, Community / Street, Landmark"
                  className="field text-xs"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">Project Scope</label>
                  <select
                    value={form.projectType}
                    onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                    className="field text-xs"
                  >
                    <option value="Full Villa Interior & Doors">Full Villa Interior &amp; Doors</option>
                    <option value="Main Entrance Door Commission">Main Entrance Door Commission</option>
                    <option value="Luxury Custom Kitchen Cabinetry">Luxury Custom Kitchen Cabinetry</option>
                    <option value="Media Wall & Acoustic Paneling">Media Wall &amp; Acoustic Paneling</option>
                    <option value="Commercial / Office Millwork">Commercial / Office Millwork</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-cream/60 block mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={form.preferredDate}
                    onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                    className="field text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Preferred Time Window</label>
                <select
                  value={form.preferredTime}
                  onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                  className="field text-xs"
                >
                  <option value="Morning (10:00 AM - 1:00 PM)">Morning (10:00 AM - 1:00 PM)</option>
                  <option value="Afternoon (1:00 PM - 5:00 PM)">Afternoon (1:00 PM - 5:00 PM)</option>
                  <option value="Evening (5:00 PM - 8:00 PM)">Evening (5:00 PM - 8:00 PM)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Special Requirements / Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Existing architrave removal, scaffolding required, gate security pass..."
                  className="field text-xs"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-gold flex-1 text-center text-xs tracking-wider uppercase font-semibold disabled:opacity-60"
                >
                  {submitting ? "Booking Survey..." : "Confirm Site Measurement"}
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppBooking}
                  className="btn btn-outline flex-1 text-center text-xs tracking-wider uppercase"
                >
                  Book on WhatsApp
                </button>
              </div>
            </form>

            {/* Sidebar Benefits */}
            <div className="measurement-page__benefits glass rounded-3xl p-6 lg:p-8 border border-white/10 space-y-5 text-xs text-cream/70">
              <p className="eyebrow text-gold">What&apos;s Included in Survey</p>
              <ul className="space-y-3">
                <li className="flex gap-2.5">
                  <span className="text-gold">✓</span>
                  <span><strong>Laser 3D Dimensioning:</strong> Height, width, diagonal squareness, and wall plumb analysis.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-gold">✓</span>
                  <span><strong>Physical Sample Box:</strong> Burma teak, American walnut, white oak, and lacquered finish swatches.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-gold">✓</span>
                  <span><strong>Substrate &amp; Lintel Review:</strong> Verification of wall load-bearing capacity for heavy solid timber doors.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-gold">✓</span>
                  <span><strong>CAD Shop Drawings:</strong> Elevation and cross-sectional plans produced within 48 hours of site visit.</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
