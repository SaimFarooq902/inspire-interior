"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function AnnouncementBar({ announcements }) {
  const items = announcements || [];
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setIdx(i => (i + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length]);

  const current = items[idx];
  const close = () => {
    setClosed(true);
    window.dispatchEvent(new Event("inspire-announcement-dismiss"));
  };
  useEffect(() => {
    if (!current?.endsAt) return setLeft(null);
    const tick = () => setLeft(Math.max(0, new Date(current.endsAt) - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [current?.endsAt]);

  if (closed || items.length === 0) return null;
  const dh = (ms) => { const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60; return `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m`; };

  return (
    <div className="bg-gold text-espresso text-[11px] tracking-[.14em] uppercase relative z-[55]">
      <div className="max-w-7xl mx-auto px-10 sm:px-6 min-h-9 py-1 flex items-center justify-center gap-x-3 gap-y-1">
        <div className="announcement-ticker min-w-0 flex-1" aria-label={current.text}>
          <div className="announcement-ticker__track">
            <span>{current.text}</span>
            <span aria-hidden="true">{current.text}</span>
          </div>
        </div>
        {current.countdown && left != null && <span className="hidden sm:inline font-semibold whitespace-nowrap">— ends in {dh(left)}</span>}
        {current.ctaText && <Link href={current.ctaHref || "/shop"} className="underline underline-offset-2 hover:opacity-70 whitespace-nowrap">{current.ctaText} →</Link>}
      </div>
      <button onClick={close} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100" aria-label="Dismiss">✕</button>
    </div>
  );
}
