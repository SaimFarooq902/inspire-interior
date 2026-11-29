"use client";
import { useMemo, useState } from "react";
import { captureAttribution } from "@/lib/attribution";
import { useStore } from "@/components/StoreProvider";
import { toAED } from "@/lib/format";

export default function CustomizerClient({ materials, products }) {
  const { addToCart, toast } = useStore();
  const [type, setType] = useState("Solid Wood Door");
  const [mat, setMat] = useState(materials[0]?.slug || "");
  const [finish, setFinish] = useState("");
  const [width, setWidth] = useState(90);
  const [height, setHeight] = useState(220);
  const [thickness, setThickness] = useState(4.5);
  const [qty, setQty] = useState(1);
  const [features, setFeatures] = useState([]);
  const [refProduct, setRefProduct] = useState(products[0]?.id || "");

  const FEATURES = [
    ["CNC carved detailing", 1200], ["Brass inlay", 900], ["Tempered glass panel", 1500],
    ["Concealed hinges", 350], ["Smart lock preparation", 500], ["Sound insulation core", 800],
  ];

  const sel = materials.find(m => m.slug === mat);
  const rate = sel ? sel.pricePerSqft : 40;
  const typeMult = { "Solid Wood Door": 1, "Wardrobe": 1.15, "Kitchen Unit": 1.3, "Wall Paneling": 0.9, "Furniture Piece": 1.1 }[type] || 1;

  const estimate = useMemo(() => {
    const sqft = (width / 100) * (height / 100) * 10.7639;
    const featureSum = features.reduce((s, f) => s + (FEATURES.find(x => x[0] === f)?.[1] || 0), 0);
    const base = sqft * rate * typeMult * (1 + (thickness - 4.5) * 0.08);
    const total = (base + featureSum) * qty;
    return Math.round(total * 100) / 100;
  }, [width, height, thickness, rate, typeMult, features, qty]);

  const toggled = (f) => setFeatures(fs => fs.includes(f) ? fs.filter(x => x !== f) : [...fs, f]);

  const summary = `${type} · ${sel?.name} · ${width}×${height}cm × ${thickness}cm · ${finish || "Natural"}${features.length ? " · " + features.join(", ") : ""}`;

  const addCustom = async () => {
    const refId = Number(refProduct);
    if (refId) {
      await addToCart(refId, qty);
      toast(`Custom commission added — ${summary}`);
    } else {
      toast("Select a base product to attach this commission to");
    }
  };

  const submitQuote = async () => {
    const name = prompt("Your name for the quotation request:");
    if (!name) return;
    const email = prompt("Your email:");
    if (!email) return;
    const r = await fetch("/api/quotation", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, productType: type, material: sel?.name, finish, width, height, qty, notes: features.join(", "), estimate, items: [{ label: summary, price: estimate }], ...captureAttribution() }),
    });
    const j = await r.json();
    toast(j.ok ? `Quotation ${j.ref} submitted — our team will price it within 24h` : "Failed to submit quotation");
  };

  return (
    <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-10">
      <div className="glass rounded-3xl p-8 space-y-7">
        <div>
          <p className="eyebrow mb-3">1 · Commission Type</p>
          <div className="flex flex-wrap gap-2">
            {Object.keys(typeMult).map(t => (
              <button key={t} onClick={() => setType(t)} className={`glass rounded-full px-4 py-2 text-xs tracking-wide transition-all ${type === t ? "text-gold border-gold/60" : "hover:border-white/40"}`}>{t}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="eyebrow mb-3">2 · Wood / Material</p>
          <select className="field" value={mat} onChange={e => setMat(e.target.value)}>
            {materials.map(m => <option key={m.slug} value={m.slug}>{m.name} — AED {m.pricePerSqft}/sqft</option>)}
          </select>
          {sel && <p className="text-xs text-cream/50 mt-2">{sel.desc}</p>}
        </div>
        <div>
          <p className="eyebrow mb-3">3 · Dimensions (cm)</p>
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-cream/60">Width<input type="number" min="10" max="600" value={width} onChange={e => setWidth(+e.target.value)} className="field mt-1" /></label>
            <label className="text-xs text-cream/60">Height<input type="number" min="10" max="400" value={height} onChange={e => setHeight(+e.target.value)} className="field mt-1" /></label>
            <label className="text-xs text-cream/60">Thickness<input type="number" min="1" max="12" step="0.5" value={thickness} onChange={e => setThickness(+e.target.value)} className="field mt-1" /></label>
          </div>
        </div>
        <div>
          <p className="eyebrow mb-3">4 · Finish</p>
          <select className="field" value={finish} onChange={e => setFinish(e.target.value)}>
            <option value="">Natural</option>
            {(() => { try { return JSON.parse(sel?.finishes || "[]"); } catch { return []; } })().map(f => <option key={f}>{f}</option>)}
          </select>
        </div>
        <div>
          <p className="eyebrow mb-3">5 · Additional Features</p>
          <div className="flex flex-wrap gap-2">
            {FEATURES.map(([f, p]) => (
              <button key={f} onClick={() => toggled(f)} className={`glass rounded-full px-4 py-2 text-xs transition-all ${features.includes(f) ? "text-gold border-gold/60" : "hover:border-white/40"}`}>
                {f} <span className="text-cream/40">+{toAED(p)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-cream/60">Quantity<input type="number" min="1" value={qty} onChange={e => setQty(Math.max(1, +e.target.value))} className="field mt-1" /></label>
          <label className="text-xs text-cream/60">Attach to base product<select className="field mt-1" value={refProduct} onChange={e => setRefProduct(e.target.value)}>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></label>
        </div>
      </div>

      {/* Live summary */}
      <div className="lg:sticky lg:top-28 h-max">
        <div className="glass-strong rounded-3xl p-8">
          <p className="eyebrow mb-4">Live Configuration</p>
          <ul className="text-sm space-y-2 text-cream/75 mb-5">
            <li className="flex justify-between"><span>Type</span><span>{type}</span></li>
            <li className="flex justify-between"><span>Material</span><span>{sel?.name}</span></li>
            <li className="flex justify-between"><span>Dimensions</span><span>{width} × {height} × {thickness} cm</span></li>
            <li className="flex justify-between"><span>Finish</span><span>{finish || "Natural"}</span></li>
            <li className="flex justify-between"><span>Features</span><span className="text-right max-w-[55%]">{features.join(", ") || "—"}</span></li>
            <li className="flex justify-between"><span>Quantity</span><span>×{qty}</span></li>
          </ul>
          <div className="border-t border-white/10 pt-5 mb-6">
            <p className="text-cream/50 text-xs tracking-[.2em] uppercase mb-1">Estimated commission value</p>
            <p className="font-serif text-4xl gold-text">{toAED(estimate)}</p>
            <p className="text-[11px] text-cream/40 mt-2">Calculated from admin-configured material rates. Final price confirmed after measurement or via formal quotation.</p>
          </div>
          <div className="space-y-3">
            <button onClick={addCustom} className="btn btn-gold w-full">Add to Cart as Custom Item</button>
            <button onClick={submitQuote} className="btn btn-outline w-full">Request Formal Quotation</button>
          </div>
        </div>
      </div>
    </div>
  );
}
