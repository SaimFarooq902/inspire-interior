"use client";
import { useStore } from "./StoreProvider";

// Privacy-first consent choice for the Meta Pixel. No event fires (browser or
// server) until the visitor explicitly opts in.
export default function PixelConsent() {
  const { pixelConsent, grantPixelConsent } = useStore();
  if (pixelConsent) return null;
  return (
    <div className="pixel-consent fixed bottom-24 right-6 z-[70] glass-strong rounded-2xl p-5 w-72 shadow-2xl">
      <p className="text-sm mb-2">Personalised marketing?</p>
      <p className="text-xs text-cream/60 mb-4">We use the Meta Pixel to show relevant interiors and measure campaigns. Choose “Allow” to opt in, or continue without it.</p>
      <div className="flex gap-2">
        <button onClick={() => grantPixelConsent(true)} className="btn btn-gold flex-1 !py-2 !px-3 !text-[10px]">Allow</button>
        <button onClick={() => grantPixelConsent(false)} className="btn btn-outline !py-2 !px-3 !text-[10px]">Decline</button>
      </div>
    </div>
  );
}
