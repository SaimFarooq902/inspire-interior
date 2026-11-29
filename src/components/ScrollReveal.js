"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    const observe = () => document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
    observe();
    const t = setTimeout(observe, 400);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [pathname]);
  return null;
}
