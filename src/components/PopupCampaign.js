"use client";
import { useEffect, useState } from "react";
import { useStore } from "./StoreProvider";

export default function PopupCampaign() {
  const { toast } = useStore();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("inspire_popup")) return;
    const t = setTimeout(() => setOpen(true), 9000);
    return () => clearTimeout(t);
  }, []);
  if (!open) return null;
  const close = () => { setOpen(false); sessionStorage.setItem("inspire_popup", "1"); };
  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/70" onClick={close} />
      <div className="relative glass-strong rounded-3xl max-w-md w-full max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:p-10 text-center border border-gold/30 shadow-2xl">
        <button onClick={close} className="absolute top-4 right-5 text-xl hover:text-gold">×</button>
        <p className="eyebrow mb-3">Private Invitation</p>
        <h3 className="font-serif text-3xl mb-3">Join the Inner Circle</h3>
        <p className="text-sm text-cream/70 mb-6">Private previews, atelier stories and seasonal offers — once a month, never more.</p>
        <form onSubmit={e => { e.preventDefault(); close(); toast("Welcome to the inner circle ✦"); }}
          className="flex flex-col sm:flex-row gap-2">
          <input required type="email" placeholder="Your email" className="field flex-1" />
          <button className="btn btn-gold !px-5 w-full sm:w-auto">Join</button>
        </form>
      </div>
    </div>
  );
}
