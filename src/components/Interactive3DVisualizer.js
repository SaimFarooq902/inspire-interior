"use client";
import { useState, useRef, useEffect } from "react";

const FINISHES = [
  { id: "walnut", name: "American Walnut", hex: "#3D2619", grain: "linear-gradient(45deg, #3D2619 0%, #2A170E 40%, #4E3222 70%, #25140C 100%)", texture: "Dark rich espresso timber with deep cathedral grain." },
  { id: "oak", name: "Natural White Oak", hex: "#B89B72", grain: "linear-gradient(90deg, #B89B72 0%, #A28359 30%, #C4A881 60%, #987A50 100%)", texture: "Warm blonde European oak with subtle linear rays." },
  { id: "teak", name: "Smoked Burma Teak", hex: "#633F23", grain: "linear-gradient(135deg, #633F23 0%, #4D2F17 50%, #7A4F2E 100%)", texture: "Golden-brown oily timber with high natural weather resistance." },
  { id: "ash", name: "Warm Ash", hex: "#9E8268", grain: "linear-gradient(120deg, #9E8268 0%, #7E654E 50%, #B1947A 100%)", texture: "Pronounced porous figure with silky satin sheen." },
  { id: "charcoal", name: "Matte Charcoal Black", hex: "#222224", grain: "linear-gradient(180deg, #2A2A2D 0%, #1A1A1C 60%, #222225 100%)", texture: "Contemporary dark architectural stain with visible timber texture." },
];

const HANDLES = [
  { id: "brass-bar", name: "Solid Brushed Brass Pull (120cm)", color: "#D4AF37" },
  { id: "matte-black", name: "Concealed Matte Black Flush Grip", color: "#1E1E1E" },
  { id: "lever-rose", name: "German Mortise Lever & Rose (Satin Nickel)", color: "#C0C0C0" },
];

const PANEL_STYLES = [
  { id: "flush-minimal", name: "Modern Minimal Flush Leaf" },
  { id: "vertical-slats", name: "Vertical Fluted Timber Slats" },
  { id: "geometric-inlay", name: "Brass Line Architectural Inlay" },
];

export default function Interactive3DVisualizer({ initialFinish = "walnut" }) {
  const [selectedFinish, setSelectedFinish] = useState(initialFinish);
  const [selectedHandle, setSelectedHandle] = useState("brass-bar");
  const [panelStyle, setPanelStyle] = useState("geometric-inlay");
  const [rotateX, setRotateX] = useState(-5);
  const [rotateY, setRotateY] = useState(15);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);

  const activeFinishObj = FINISHES.find((f) => f.id === selectedFinish) || FINISHES[0];
  const activeHandleObj = HANDLES.find((h) => h.id === selectedHandle) || HANDLES[0];

  const handlePointerDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX || e.touches?.[0]?.clientX || 0);
    setStartY(e.clientY || e.touches?.[0]?.clientY || 0);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0;
    const deltaX = clientX - startX;
    const deltaY = clientY - startY;

    setRotateY((prev) => Math.max(-55, Math.min(55, prev + deltaX * 0.4)));
    setRotateX((prev) => Math.max(-30, Math.min(30, prev - deltaY * 0.4)));

    setStartX(clientX);
    setStartY(clientY);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const resetAngle = () => {
    setRotateX(-5);
    setRotateY(15);
  };

  return (
    <div className="visualizer-page__panel glass-strong rounded-3xl p-6 lg:p-10 border border-[#C5A059]/30 relative overflow-hidden">
      <div className="grid lg:grid-cols-[1.3fr_0.9fr] gap-10 items-center">
        {/* Interactive 3D Canvas / Perspective Box */}
        <div
          className="visualizer-page__canvas relative min-h-[460px] md:min-h-[560px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing perspective-1200"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          style={{ perspective: "1200px" }}
        >
          {/* Ambient Lighting Reflections */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-radial from-[#C5A059]/10 via-transparent to-transparent opacity-60" />

          {/* 3D Door Assembly */}
          <div
            className="relative transition-transform duration-75 ease-out shadow-2xl max-w-[80vw]"
            style={{
              width: "min(240px, 60vw)",
              height: "min(440px, 110vw)",
              transformStyle: "preserve-3d",
              transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
            }}
          >
            {/* Outer Architectural Rebated Frame */}
            <div
              className="absolute -inset-4 rounded-xl border-8 border-[#2E1E14] shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
              style={{
                transform: "translateZ(-15px)",
                background: "#18100B",
              }}
            />

            {/* Front Leaf Face */}
            <div
              className="absolute inset-0 rounded-lg overflow-hidden border border-white/10 shadow-2xl transition-all duration-500"
              style={{
                background: activeFinishObj.grain,
                transform: "translateZ(10px)",
              }}
            >
              {/* Natural wood pores overlay */}
              <div
                className="absolute inset-0 opacity-25 mix-blend-overlay"
                style={{
                  backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, transparent 2px, rgba(0,0,0,0.12) 4px)`,
                }}
              />

              {/* Panel Inlay Styles */}
              {panelStyle === "vertical-slats" && (
                <div className="absolute inset-0 flex justify-between px-3 py-6 pointer-events-none">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="w-2.5 h-full rounded-sm bg-black/35 shadow-inner border-r border-white/10"
                    />
                  ))}
                </div>
              )}

              {panelStyle === "geometric-inlay" && (
                <div className="absolute inset-0 p-5 pointer-events-none">
                  <div className="w-full h-full border border-[#D4AF37]/50 rounded p-4 relative">
                    <div className="absolute inset-x-8 top-1/3 h-px bg-[#D4AF37]/50" />
                    <div className="absolute inset-x-8 bottom-1/3 h-px bg-[#D4AF37]/50" />
                    <div className="absolute inset-y-12 left-1/2 w-px bg-[#D4AF37]/50" />
                  </div>
                </div>
              )}

              {/* Specular Ambient Glow */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `linear-gradient(${115 + rotateY}deg, rgba(255,255,255,0.2) 0%, transparent 60%)`,
                }}
              />

              {/* Handle Selection Assembly */}
              <div
                className="absolute right-4 top-1/2 -translate-y-1/2 transition-all duration-300 pointer-events-none"
                style={{ transform: "translateZ(20px)" }}
              >
                {selectedHandle === "brass-bar" && (
                  <div className="w-3.5 h-44 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFF3B0] to-[#8C6D1F] shadow-[4px_4px_12px_rgba(0,0,0,0.6)] relative flex flex-col justify-between py-2">
                    <span className="w-4 h-2 -ml-0.5 bg-[#8C6D1F] rounded-sm" />
                    <span className="w-4 h-2 -ml-0.5 bg-[#8C6D1F] rounded-sm" />
                  </div>
                )}
                {selectedHandle === "matte-black" && (
                  <div className="w-4 h-36 rounded-md bg-[#1A1A1A] border border-white/20 shadow-xl flex items-center justify-center">
                    <div className="w-1.5 h-20 rounded-full bg-black shadow-inner" />
                  </div>
                )}
                {selectedHandle === "lever-rose" && (
                  <div className="relative">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#E0E0E0] to-[#888888] shadow-md flex items-center justify-center">
                      <div className="w-14 h-3 bg-gradient-to-r from-[#DDDDDD] to-[#777777] rounded -ml-6 shadow-md" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Door Leaf Edge (Depth Simulation) */}
            <div
              className="absolute top-0 bottom-0 right-0 w-5 origin-right"
              style={{
                transform: "rotateY(-90deg) translateZ(0px)",
                background: "#1C120C",
                filter: "brightness(0.7)",
              }}
            />
          </div>

          {/* Quick controls overlay */}
          <div className="visualizer-page__canvas-controls absolute bottom-4 inset-x-4 flex justify-between items-center text-[10px] tracking-[.18em] uppercase text-cream/60">
            <span className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
              Drag or swipe to rotate 3D view
            </span>
            <button
              onClick={resetAngle}
              className="bg-black/60 hover:text-gold px-3 py-1 rounded-full border border-gold/40 transition-colors"
            >
              Reset Angle
            </button>
          </div>
        </div>

        {/* Configuration Controls */}
        <div className="space-y-6">
          <div>
            <p className="eyebrow text-gold mb-1">Architectural Visualizer</p>
            <h3 className="font-serif text-3xl text-cream">Inspect Finish &amp; Grain</h3>
            <p className="text-xs text-cream/70 mt-1 leading-relaxed">
              Select verified sustainable timber veneers, bespoke inlays, and luxury hardware finishes. Real-time rendering with WebGL / CSS3D spatial perspective.
            </p>
          </div>

          {/* Wood Species & Finish Swatches */}
          <div>
            <label className="text-xs text-gold/90 font-semibold tracking-wider uppercase block mb-2.5">
              1 · Timber Species &amp; Stain
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {FINISHES.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFinish(f.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl text-left text-xs transition-all border ${selectedFinish === f.id
                      ? "border-gold bg-white/10 text-gold shadow-lg"
                      : "border-white/10 hover:border-white/30 text-cream/80"
                    }`}
                >
                  <span
                    className="w-7 h-7 rounded-lg shrink-0 border border-white/20 shadow-inner"
                    style={{ background: f.grain }}
                  />
                  <div className="truncate">
                    <span className="font-medium block truncate">{f.name}</span>
                    <span className="text-[9px] text-cream/40 block truncate">Natural Hardwood</span>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-cream/50 mt-2 italic">{activeFinishObj.texture}</p>
          </div>

          {/* Panel Carving & Inlay Style */}
          <div>
            <label className="text-xs text-gold/90 font-semibold tracking-wider uppercase block mb-2.5">
              2 · Surface Profile &amp; Detailing
            </label>
            <div className="flex flex-wrap gap-2">
              {PANEL_STYLES.map((ps) => (
                <button
                  key={ps.id}
                  onClick={() => setPanelStyle(ps.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs transition-all border ${panelStyle === ps.id
                      ? "border-gold bg-white/10 text-gold font-medium"
                      : "border-white/10 hover:border-white/30 text-cream/80"
                    }`}
                >
                  {ps.name}
                </button>
              ))}
            </div>
          </div>

          {/* Hardware & Pull Handle Package */}
          <div>
            <label className="text-xs text-gold/90 font-semibold tracking-wider uppercase block mb-2.5">
              3 · Hardware &amp; Pull Accent
            </label>
            <div className="space-y-2">
              {HANDLES.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setSelectedHandle(h.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs text-left transition-all border ${selectedHandle === h.id
                      ? "border-gold bg-white/10 text-gold font-medium"
                      : "border-white/10 hover:border-white/30 text-cream/80"
                    }`}
                >
                  <span>{h.name}</span>
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/30"
                    style={{ backgroundColor: h.color }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* CTA shortcuts */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <a
              href="/calculator"
              className="btn btn-gold flex-1 text-center text-xs tracking-wider uppercase"
            >
              Calculate Price For This Spec
            </a>
            <a
              href="/book-measurement"
              className="btn btn-outline flex-1 text-center text-xs tracking-wider uppercase"
            >
              Request Timber Sample
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
