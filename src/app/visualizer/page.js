import Interactive3DVisualizer from "@/components/Interactive3DVisualizer";
import Link from "next/link";

export const metadata = {
  title: "3D Architectural Finish Visualizer — INSPIRE INTERIORS",
  description: "Inspect natural hardwood grains, American walnut, Burma teak, white oak, and bespoke architectural hardware in a spatial 3D perspective.",
};

export default function VisualizerPage() {
  return (
    <div className="visualizer-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold mb-2">Architectural Material Experience</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
              3D Wood Finish <em className="gold-text not-italic">Visualizer</em>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
              Experience the visual depth of hand-rubbed timber grains, CNC fluting, brass line inlays, and luxury pulls. Touch and drag to rotate in spatial 3D perspective.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/calculator" className="btn btn-outline text-xs">
              Live Price Calculator →
            </Link>
            <Link href="/wood-varieties" className="btn btn-gold text-xs">
              Wood Species Library
            </Link>
          </div>
        </div>

        <Interactive3DVisualizer initialFinish="walnut" />

        {/* Technical Specification Strip */}
        <div className="grid md:grid-cols-4 gap-6 mt-14 pt-10 border-t border-white/10 text-xs">
          <div>
            <p className="eyebrow text-gold mb-1">Kiln-Dried Moisture</p>
            <p className="font-serif text-xl text-cream">8% – 10% Controlled</p>
            <p className="text-cream/50 mt-1">Stabilized in computer-monitored kiln chambers to eliminate warping in arid gulf and subcontinental climates.</p>
          </div>
          <div>
            <p className="eyebrow text-gold mb-1">Italian Polyurethane</p>
            <p className="font-serif text-xl text-cream">5-Coat System</p>
            <p className="text-cream/50 mt-1">Multi-stage UV-resistant, scratch-shield polyurethane and open-grain oils applied in a sterile spray atelier.</p>
          </div>
          <div>
            <p className="eyebrow text-gold mb-1">Concealed Precision</p>
            <p className="font-serif text-xl text-cream">3D Adjustable Hinges</p>
            <p className="text-cream/50 mt-1">German Anselmi &amp; Simonswerk 120kg concealed pivot assemblies tested for 200,000 opening cycles.</p>
          </div>
          <div>
            <p className="eyebrow text-gold mb-1">Architectural Warranty</p>
            <p className="font-serif text-xl text-cream">10-Year Guarantee</p>
            <p className="text-cream/50 mt-1">Comprehensive structural warranty against delamination, joint split, or timber shrinkage.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
