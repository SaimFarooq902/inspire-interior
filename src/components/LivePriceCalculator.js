"use client";
import { useState, useMemo } from "react";
import { useStore } from "./StoreProvider";
import {
  WOOD_SPECIES,
  CORE_TYPES,
  FINISH_OPTIONS,
  HARDWARE_PACKAGES,
  FRAME_TYPES,
  INSTALLATION_OPTIONS,
  calculateWoodworkPrice,
} from "@/lib/pricingEngine";

export default function LivePriceCalculator() {
  const { activeCurrency, formatPrice, addBoqItem, toast } = useStore();

  const [category, setCategory] = useState("entrance-doors");
  const [unit, setUnit] = useState("cm");
  const [width, setWidth] = useState(105);
  const [height, setHeight] = useState(240);
  const [thicknessCm, setThicknessCm] = useState(5.0);
  const [woodSpeciesId, setWoodSpeciesId] = useState("burma-teak");
  const [coreTypeId, setCoreTypeId] = useState("solid-core");
  const [finishId, setFinishId] = useState("natural-matte-polyurethane");
  const [hardwareId, setHardwareId] = useState("luxury-brass-pull");
  const [frameId, setFrameId] = useState("solid-wood-rebated");
  const [installationId, setInstallationId] = useState("site-turnkey");
  const [qty, setQty] = useState(1);
  const [targetRoom, setTargetRoom] = useState("Main Entrance");

  // Calculate live estimate using decimal-safe engine
  const calculation = useMemo(() => {
    return calculateWoodworkPrice({
      category,
      width,
      height,
      thicknessCm,
      unit,
      woodSpeciesId,
      coreTypeId,
      finishId,
      hardwareId,
      frameId,
      installationId,
      qty,
      currency: activeCurrency,
    });
  }, [
    category,
    width,
    height,
    thicknessCm,
    unit,
    woodSpeciesId,
    coreTypeId,
    finishId,
    hardwareId,
    frameId,
    installationId,
    qty,
    activeCurrency,
  ]);

  const handleAddToBoQ = () => {
    addBoqItem({
      room: targetRoom,
      title: `${calculation.selections.wood} ${calculation.selections.category}`,
      specs: `${calculation.dimensions.width}×${calculation.dimensions.height}${calculation.dimensions.unit} (${calculation.dimensions.thicknessCm}cm thick) · ${calculation.selections.finish} · ${calculation.selections.hardware}`,
      qty,
      unitPriceAED: calculation.breakdownAED.unitTotal,
      category,
      pricingConfig: {
        model: "architectural",
        category,
        width,
        height,
        thicknessCm,
        unit,
        woodSpeciesId,
        coreTypeId,
        finishId,
        hardwareId,
        frameId,
        installationId,
        qty,
      },
      notes: `${calculation.selections.core} · ${calculation.selections.frame} · ${calculation.selections.installation}`,
    });
  };

  const handleWhatsAppQuote = () => {
    const text = encodeURIComponent(
      `Hello INSPIRE INTERIORS,\n\nI calculated a live estimate for a custom woodwork piece:\n` +
      `• Category: ${calculation.selections.category}\n` +
      `• Timber: ${calculation.selections.wood}\n` +
      `• Dimensions: ${calculation.dimensions.width} × ${calculation.dimensions.height} ${calculation.dimensions.unit} (${calculation.dimensions.sqft} sqft)\n` +
      `• Thickness: ${calculation.dimensions.thicknessCm} cm\n` +
      `• Core: ${calculation.selections.core}\n` +
      `• Finish: ${calculation.selections.finish}\n` +
      `• Hardware: ${calculation.selections.hardware}\n` +
      `• Frame: ${calculation.selections.frame}\n` +
      `• Installation: ${calculation.selections.installation}\n` +
      `• Quantity: ${qty}\n` +
      `• Indicative Total: ${calculation.pricing.formattedTotalPrice}\n\n` +
      `Please confirm material availability and schedule site measurement.`
    );
    window.open(`https://wa.me/966501967501?text=${text}`, "_blank");
  };

  return (
    <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-8 items-start">
      {/* Input controls form */}
      <div className="glass-strong rounded-3xl p-6 lg:p-8 space-y-6 border border-white/10">
        <div>
          <span className="eyebrow text-gold mb-1 block">Step 1 · Commission Scope</span>
          <h2 className="font-serif text-2xl text-cream">Select Product &amp; Room Target</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
            {[
              ["entrance-doors", "Main Entrance Door"],
              ["doors", "Interior Room Door"],
              ["kitchens", "Kitchen Cabinetry"],
              ["media-walls", "Media Wall / Paneling"],
              ["wardrobes", "Bespoke Wardrobe"],
              ["furniture", "Custom Solid Furniture"],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setCategory(id)}
                className={`px-3 py-2.5 rounded-xl text-xs text-left transition-all border ${category === id
                    ? "border-gold bg-white/10 text-gold font-medium"
                    : "border-white/10 hover:border-white/30 text-cream/70"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Dimensions & Unit */}
        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="eyebrow text-gold">Step 2 · Architectural Dimensions</span>
            <div className="flex gap-1 text-[10px]">
              {["cm", "in", "ft", "m"].map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className={`px-2 py-0.5 rounded uppercase font-mono ${unit === u ? "bg-gold text-espresso font-bold" : "text-cream/60 hover:text-white"
                    }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-cream/60 block mb-1">
                Width ({unit})
              </label>
              <input
                type="number"
                min="10"
                max="1000"
                step="0.5"
                value={width}
                onChange={(e) => setWidth(Math.max(1, Number(e.target.value)))}
                className="field text-sm font-mono w-full"
              />
            </div>
            <div>
              <label className="text-[11px] text-cream/60 block mb-1">
                Height ({unit})
              </label>
              <input
                type="number"
                min="10"
                max="1000"
                step="0.5"
                value={height}
                onChange={(e) => setHeight(Math.max(1, Number(e.target.value)))}
                className="field text-sm font-mono w-full"
              />
            </div>
            <div>
              <label className="text-[11px] text-cream/60 block mb-1">
                Leaf Thickness (cm)
              </label>
              <input
                type="number"
                min="3.0"
                max="15.0"
                step="0.5"
                value={thicknessCm}
                onChange={(e) => setThicknessCm(Math.max(2, Number(e.target.value)))}
                className="field text-sm font-mono w-full"
              />
            </div>
          </div>
          <p className="text-[11px] text-cream/50 mt-2">
            Calculated Surface Area: <span className="text-gold font-mono font-medium">{calculation.dimensions.sqft} sqft</span> ({width} × {height} {unit})
          </p>
        </div>

        {/* Timber Species */}
        <div className="pt-4 border-t border-white/10">
          <span className="eyebrow text-gold mb-2 block">Step 3 · Timber &amp; Wood Species</span>
          <select
            value={woodSpeciesId}
            onChange={(e) => setWoodSpeciesId(e.target.value)}
            className="field text-sm"
          >
            {WOOD_SPECIES.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} — ({w.density}, Origin: {w.origin})
              </option>
            ))}
          </select>
        </div>

        {/* Core & Build Construction */}
        <div className="pt-4 border-t border-white/10">
          <span className="eyebrow text-gold mb-2 block">Step 4 · Core Construction</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CORE_TYPES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCoreTypeId(c.id)}
                className={`p-3 rounded-xl text-left text-xs transition-all border ${coreTypeId === c.id
                    ? "border-gold bg-white/10 text-gold"
                    : "border-white/10 hover:border-white/30 text-cream/70"
                  }`}
              >
                <span className="font-semibold block">{c.name}</span>
                <span className="text-[10px] text-cream/50 block mt-0.5">{c.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Finish & Polish */}
        <div className="pt-4 border-t border-white/10">
          <span className="eyebrow text-gold mb-2 block">Step 5 · Finish &amp; Polish Technique</span>
          <select
            value={finishId}
            onChange={(e) => setFinishId(e.target.value)}
            className="field text-sm"
          >
            {FINISH_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        {/* Hardware, Frame, Installation */}
        <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
          <div>
            <label className="text-[11px] text-cream/60 block mb-1">Hardware Package</label>
            <select
              value={hardwareId}
              onChange={(e) => setHardwareId(e.target.value)}
              className="field text-xs"
            >
              {HARDWARE_PACKAGES.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-cream/60 block mb-1">Architrave &amp; Frame</label>
            <select
              value={frameId}
              onChange={(e) => setFrameId(e.target.value)}
              className="field text-xs"
            >
              {FRAME_TYPES.map((fr) => (
                <option key={fr.id} value={fr.id}>
                  {fr.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-cream/60 block mb-1">Installation Service</label>
            <select
              value={installationId}
              onChange={(e) => setInstallationId(e.target.value)}
              className="field text-xs"
            >
              {INSTALLATION_OPTIONS.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quantity & Room label */}
        <div className="grid sm:grid-cols-2 gap-3 pt-4 border-t border-white/10">
          <div>
            <label className="text-[11px] text-cream/60 block mb-1">Quantity</label>
            <input
              type="number"
              min="1"
              max="500"
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value))))}
              className="field text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] text-cream/60 block mb-1">Room / Floor Schedule Label</label>
            <input
              type="text"
              value={targetRoom}
              onChange={(e) => setTargetRoom(e.target.value)}
              placeholder="e.g. Master Bedroom, Majlis, Villa Main"
              className="field text-sm"
            />
          </div>
        </div>
      </div>

      {/* Sticky Live Price Summary Panel */}
      <div className="lg:sticky lg:top-24 space-y-5">
        <div className="glass-strong rounded-3xl p-6 lg:p-7 border border-[#C5A059]/40 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/10 rounded-full blur-2xl pointer-events-none" />

          <p className="eyebrow text-gold mb-1">Live Indicative Estimate</p>
          <p className="font-serif text-4xl lg:text-5xl text-[#F7F3EE] mt-2 mb-1">
            {calculation.pricing.formattedTotalPrice}
          </p>
          <p className="text-xs text-cream/50">
            Unit Rate: <span className="font-mono text-cream/80">{calculation.pricing.formattedUnitPrice}</span> (x{qty})
          </p>

          {/* Breakdown Schedule */}
          <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5 text-xs">
            <div className="flex justify-between text-cream/70">
              <span>Timber &amp; Core Subtotal</span>
              <span className="font-mono">{formatPrice(calculation.breakdownAED.baseTimber)}</span>
            </div>
            <div className="flex justify-between text-cream/70">
              <span>Italian Polyurethane Finish</span>
              <span className="font-mono">{formatPrice(calculation.breakdownAED.finish)}</span>
            </div>
            <div className="flex justify-between text-cream/70">
              <span>Hardware &amp; Latch Package</span>
              <span className="font-mono">{formatPrice(calculation.breakdownAED.hardware)}</span>
            </div>
            <div className="flex justify-between text-cream/70">
              <span>Matching Frame &amp; Architrave</span>
              <span className="font-mono">{formatPrice(calculation.breakdownAED.frame)}</span>
            </div>
            <div className="flex justify-between text-cream/70">
              <span>Site Survey &amp; Master Installation</span>
              <span className="font-mono">{formatPrice(calculation.breakdownAED.installation)}</span>
            </div>
            <div className="flex justify-between font-semibold text-gold pt-3 border-t border-white/10">
              <span>Total Indicative Scope ({qty} units)</span>
              <span className="font-mono text-sm">{calculation.pricing.formattedTotalPrice}</span>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-[10px] text-cream/40 leading-relaxed mt-5 italic">
            * Estimate calculated by centralized pricing engine using live rate tables. Final quotation requires precision laser site measurement and architectural drawing verification.
          </p>

          {/* Action CTAs */}
          <div className="mt-6 space-y-2.5">
            <button
              onClick={handleAddToBoQ}
              className="btn btn-gold w-full text-center text-xs tracking-wider uppercase font-semibold"
            >
              + Add to Project BoQ Schedule
            </button>
            <button
              onClick={handleWhatsAppQuote}
              className="btn btn-outline w-full text-center text-xs tracking-wider uppercase"
            >
              Send Quote to WhatsApp
            </button>
          </div>
        </div>

        {/* Laser Measurement Booking Prompt */}
        <div className="glass rounded-2xl p-5 border border-white/10 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cream">Need physical timber samples?</p>
            <p className="text-[11px] text-cream/50 mt-0.5">Book our engineer for a site laser survey.</p>
          </div>
          <a
            href="/book-measurement"
            className="btn btn-gold !py-2 !px-4 !text-[10px] shrink-0"
          >
            Book Free Survey
          </a>
        </div>
      </div>
    </div>
  );
}
