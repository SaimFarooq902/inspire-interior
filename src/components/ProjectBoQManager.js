"use client";
import { useState, useMemo } from "react";
import { useStore } from "./StoreProvider";
import Link from "next/link";
import { captureAttribution } from "@/lib/attribution";

export default function ProjectBoQManager() {
  const {
    boqItems,
    updateBoqItem,
    removeBoqItem,
    clearBoq,
    formatPrice,
    activeCurrency,
    toast,
  } = useStore();

  const [filterRoom, setFilterRoom] = useState("all");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);
  const [clientInfo, setClientInfo] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    country: "United Arab Emirates",
    projectScope: "Turnkey Villa Woodwork",
    notes: "",
  });

  // Group items by room
  const rooms = useMemo(() => {
    const list = Array.from(new Set(boqItems.map((i) => i.room || "General Scope")));
    return list;
  }, [boqItems]);

  const displayedItems = useMemo(() => {
    if (filterRoom === "all") return boqItems;
    return boqItems.filter((i) => (i.room || "General Scope") === filterRoom);
  }, [boqItems, filterRoom]);

  // Total project calculation
  const projectTotalAED = useMemo(() => {
    return boqItems.reduce((sum, item) => sum + (Number(item.unitPriceAED) || 0) * (Number(item.qty) || 1), 0);
  }, [boqItems]);

  const handleExportCSV = () => {
    if (!boqItems.length) {
      toast("No items in BoQ to export");
      return;
    }
    const headers = ["Room / Location", "Item Description", "Specifications", "Quantity", "Unit Rate (AED)", "Total (AED)", "Notes"];
    const rows = boqItems.map((item) => [
      `"${item.room || ""}"`,
      `"${item.title || ""}"`,
      `"${(item.specs || "").replace(/"/g, '""')}"`,
      item.qty || 1,
      item.unitPriceAED || 0,
      (item.unitPriceAED || 0) * (item.qty || 1),
      `"${(item.notes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Inspire_Interiors_BoQ_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast("BoQ exported as CSV");
  };

  const handleFormalBoQSubmit = async (e) => {
    e.preventDefault();
    if (!clientInfo.name || !clientInfo.phone) {
      toast("Please provide your name and phone number");
      return;
    }
    if (!boqItems.length) {
      toast("Please add at least one item to your BoQ schedule");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: clientInfo.name,
        email: clientInfo.email || `${clientInfo.phone.replace(/[^0-9]/g, "")}@enquiry.inspire`,
        phone: clientInfo.phone,
        productType: `Multi-Room BoQ (${boqItems.length} lines, ${clientInfo.projectScope})`,
        notes: `[Location: ${clientInfo.city}, ${clientInfo.country}] Notes: ${clientInfo.notes || "None"}`,
        estimate: projectTotalAED,
        qty: boqItems.length,
        items: boqItems.map((b) => ({
          label: `[${b.room}] ${b.title}`,
          detail: `${b.specs || ""} (Qty: ${b.qty})`,
          pricingConfig: b.pricingConfig ? { ...b.pricingConfig, qty: b.qty || 1 } : null,
        })),
        ...captureAttribution(),
      };

      const res = await fetch("/api/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.ok) {
        setSubmittedRef(data.ref);
        toast(`Quotation submitted successfully: ${data.ref}`);
      } else {
        toast(data.error || "Failed to submit quotation");
      }
    } catch {
      toast("Network error. Please try again or message via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppBoQ = () => {
    let msg = `*INSPIRE INTERIORS — MULTI-ROOM PROJECT BOQ*\n`;
    if (submittedRef) msg += `Reference: *${submittedRef}*\n`;
    msg += `Client: ${clientInfo.name || "Client"}\n`;
    msg += `Location: ${clientInfo.city || ""} ${clientInfo.country || ""}\n`;
    msg += `----------------------------------------\n`;
    boqItems.forEach((item, idx) => {
      msg += `\n*${idx + 1}. [${item.room}]* ${item.title}\n`;
      msg += `   • Specs: ${item.specs}\n`;
      msg += `   • Qty: ${item.qty} | Rate: AED ${item.unitPriceAED}\n`;
    });
    msg += `\n----------------------------------------\n`;
    msg += `*Indicative BoQ Total: AED ${projectTotalAED.toLocaleString("en")} (${activeCurrency})*\n`;
    msg += `Please review and provide formal site measurement verification.`;

    const url = `https://wa.me/966501967501?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-10">
      {/* Top Header Strip */}
        <div className="glass-strong rounded-3xl p-5 sm:p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#C5A059]/30">
          <div>
            <span className="eyebrow text-gold mb-1 block">Project Schedule</span>
            <h2 className="font-serif text-2xl sm:text-3xl text-cream">
              Multi-Room Bill of Quantities (BoQ)
            </h2>
            <p className="text-xs text-cream/70 mt-1 max-w-xl">
              Consolidate all entrance portals, room doors, bespoke kitchen units, and decorative wall cladding into a unified architectural schedule.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              onClick={handleExportCSV}
              className="btn btn-outline !text-xs !py-2 !px-3.5 sm:!py-2.5 sm:!px-4 tracking-wider uppercase"
            >
              Export CSV / Excel
            </button>
            <Link
              href="/calculator"
              className="btn btn-gold !text-xs !py-2 !px-4 sm:!py-2.5 sm:!px-5 tracking-wider uppercase"
            >
              + Add Line Item
            </Link>
            {boqItems.length > 0 && (
              <button
                onClick={clearBoq}
                className="text-[11px] text-cream/40 hover:text-red-400 transition-colors ml-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>

      {/* Room Filters */}
      {rooms.length > 1 && (
        <div className="flex gap-2 flex-wrap items-center">
          <span className="text-xs text-cream/60 mr-2 uppercase tracking-widest font-mono">
            Filter Room:
          </span>
          <button
            onClick={() => setFilterRoom("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all border ${filterRoom === "all"
                ? "border-gold bg-gold/15 text-gold"
                : "border-white/10 hover:border-white/30 text-cream/70"
              }`}
          >
            All Rooms ({boqItems.length})
          </button>
          {rooms.map((r) => (
            <button
              key={r}
              onClick={() => setFilterRoom(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all border ${filterRoom === r
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-white/10 hover:border-white/30 text-cream/70"
                }`}
            >
              {r} ({boqItems.filter((i) => (i.room || "General Scope") === r).length})
            </button>
          ))}
        </div>
      )}

      {/* BoQ Schedule Table */}
      {boqItems.length === 0 ? (
        <div className="glass rounded-3xl p-16 text-center border border-white/10">
          <p className="font-serif text-2xl text-cream/70 mb-2">Your Project BoQ is Empty</p>
          <p className="text-sm text-cream/50 max-w-md mx-auto mb-6">
            Configure custom doors, kitchens, and wall panels in our live calculator and click &quot;Add to Project BoQ&quot; to build a room-by-room architectural bill.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/calculator" className="btn btn-gold text-xs uppercase tracking-wider">
              Launch Live Calculator
            </Link>
            <Link href="/doors" className="btn btn-outline text-xs uppercase tracking-wider">
              Browse Door Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="glass rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead>
                <tr className="bg-white/5 text-[10px] tracking-[.2em] uppercase text-gold/80 border-b border-white/10">
                  <th className="py-4 px-5">Room / Location</th>
                  <th className="py-4 px-5">Item Description</th>
                  <th className="py-4 px-5">Specifications</th>
                  <th className="py-4 px-4 text-center">Qty</th>
                  <th className="py-4 px-5 text-right">Unit Rate</th>
                  <th className="py-4 px-5 text-right">Line Total</th>
                  <th className="py-4 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {displayedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 px-5 font-medium text-cream">
                      <span className="bg-[#C5A059]/15 text-gold px-2.5 py-1 rounded-md border border-gold/20">
                        {item.room || "General"}
                      </span>
                    </td>
                    <td className="py-4 px-5 font-serif text-sm text-cream">
                      {item.title}
                      {item.notes && (
                        <span className="block text-[11px] text-cream/40 font-sans mt-0.5">{item.notes}</span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-cream/70 max-w-xs font-mono text-[11px]">
                      {item.specs}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <input
                        type="number"
                        min="1"
                        max="200"
                        value={item.qty || 1}
                        onChange={(e) =>
                          updateBoqItem(item.id, {
                            qty: Math.max(1, Number(e.target.value)),
                          })
                        }
                        className="w-14 text-center field !py-1 !px-1.5 font-mono text-xs"
                      />
                    </td>
                    <td className="py-4 px-5 text-right font-mono text-cream/80">
                      {formatPrice(item.unitPriceAED)}
                    </td>
                    <td className="py-4 px-5 text-right font-mono font-semibold text-gold">
                      {formatPrice((item.unitPriceAED || 0) * (item.qty || 1))}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => removeBoqItem(item.id)}
                        className="text-red-400 hover:text-red-300 p-1.5 transition-colors"
                        title="Remove line"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Schedule Summary Strip */}
          <div className="bg-[#100B08] p-6 lg:p-8 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-white/10">
            <div>
              <span className="text-xs text-cream/50 uppercase tracking-widest block">
                Total Line Items: {boqItems.length}
              </span>
              <span className="text-xs text-cream/40">
                Indicative schedule total across all rooms ({activeCurrency})
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] tracking-[.25em] uppercase text-gold/80 block">
                Grand Project Total
              </span>
              <span className="font-serif text-3xl md:text-4xl text-[#F7F3EE] font-medium">
                {formatPrice(projectTotalAED)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Formal Submission & WhatsApp Drawer */}
      {boqItems.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Submission Form */}
          <form
            onSubmit={handleFormalBoQSubmit}
            className="glass-strong rounded-3xl p-6 lg:p-8 space-y-4 border border-white/10"
          >
            <div>
              <p className="eyebrow text-gold mb-1">Formal Engineering Review</p>
              <h3 className="font-serif text-2xl text-cream">Submit BoQ for Pricing &amp; Survey</h3>
              <p className="text-xs text-cream/60 mt-1">
                Our estimation department prepares an official signed BoQ, CAD millwork drawings, and arranges physical timber sample boxes.
              </p>
            </div>

            {submittedRef && (
              <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs">
                ✓ Formal BoQ registered with reference <strong className="font-mono text-white">{submittedRef}</strong>. Our senior estimator will provide structural drawings within 24 hours.
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={clientInfo.name}
                  onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                  placeholder="Architect / Homeowner Name"
                  className="field text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={clientInfo.phone}
                  onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })}
                  placeholder="+966501967501"
                  className="field text-xs"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-cream/60 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={clientInfo.email}
                  onChange={(e) => setClientInfo({ ...clientInfo, email: e.target.value })}
                  placeholder="architect@domain.com"
                  className="field text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-cream/60 block mb-1">City / Region</label>
                <input
                  type="text"
                  value={clientInfo.city}
                  onChange={(e) => setClientInfo({ ...clientInfo, city: e.target.value })}
                  placeholder="e.g. Dubai, Riyadh, Lahore"
                  className="field text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] text-cream/60 block mb-1">Architectural Scope &amp; Notes</label>
              <textarea
                rows={3}
                value={clientInfo.notes}
                onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })}
                placeholder="Specific timber preferences, timeline, site handover date..."
                className="field text-xs"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-gold flex-1 text-center text-xs tracking-wider uppercase font-semibold disabled:opacity-60"
              >
                {submitting ? "Submitting BoQ..." : "Submit BoQ for Approval"}
              </button>
              <button
                type="button"
                onClick={handleWhatsAppBoQ}
                className="btn btn-outline flex-1 text-center text-xs tracking-wider uppercase"
              >
                Send via WhatsApp
              </button>
            </div>
          </form>

          {/* Value Assurance Checklist */}
          <div className="glass rounded-3xl p-6 lg:p-8 border border-white/10 space-y-5 text-xs text-cream/70">
            <p className="eyebrow text-gold">What Happens Next</p>
            <div className="space-y-4">
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-gold/20 text-gold flex items-center justify-center font-mono shrink-0">1</span>
                <div>
                  <p className="font-semibold text-cream">Technical Quantity Take-Off</p>
                  <p className="text-[11px] text-cream/50 mt-0.5">Our quantity surveyors review door opening schedules, wall structural substrates, and hinge loads.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-gold/20 text-gold flex items-center justify-center font-mono shrink-0">2</span>
                <div>
                  <p className="font-semibold text-cream">Laser Site Measurement</p>
                  <p className="text-[11px] text-cream/50 mt-0.5">We dispatch technical surveyors to verify finished floor levels, wall out-of-plumb deviations, and lintel clearances.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-gold/20 text-gold flex items-center justify-center font-mono shrink-0">3</span>
                <div>
                  <p className="font-semibold text-cream">Shop Drawings &amp; Veneer Bookmatch</p>
                  <p className="text-[11px] text-cream/50 mt-0.5">Receive 1:20 sectional CAD drawings and physical veneer leaves for client sign-off before manufacturing.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
