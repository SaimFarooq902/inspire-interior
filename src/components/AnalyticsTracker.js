"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: pathname.startsWith("/product/") ? "product_view" : "page_view",
        path: pathname,
        referrer: document.referrer,
      }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) console.error("Analytics event was rejected:", response.status);
    }).catch((error) => console.error("Analytics event could not be sent:", error));
  }, [pathname]);

  return null;
}
