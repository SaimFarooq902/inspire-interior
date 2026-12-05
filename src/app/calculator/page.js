import LivePriceCalculator from "@/components/LivePriceCalculator";

export const metadata = {
  title: "Live Woodwork Price Calculator — INSPIRE INTERIORS",
  description: "Calculate custom door, kitchen, and millwork pricing based on dimensions, timber species, Italian polyurethane finish, and installation across Pakistan, Saudi Arabia, UAE and worldwide.",
};

export default function CalculatorPage() {
  return (
    <div className="calculator-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 max-w-3xl">
          <p className="eyebrow text-gold mb-2">Centralized Pricing Engine</p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
            Custom Woodwork <em className="gold-text not-italic">Price Calculator</em>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
            Enter your exact architectural measurements in feet, inches, centimeters or meters. Our live calculation engine applies decimal-safe unit normalization, timber volume multipliers, and Italian polyurethane finishes.
          </p>
        </div>

        <LivePriceCalculator />
      </div>
    </div>
  );
}
