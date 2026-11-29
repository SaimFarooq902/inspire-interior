"use client";
import { useState } from "react";

export default function SafeImage({
  src,
  alt = "Inspire Interiors Architectural Millwork",
  className = "w-full h-full object-cover",
  fallbackSrc = "/site/1600585154340-be6161a56a0c.jpg",
  loading = "lazy",
  style,
  ...props
}) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // If source is missing or marked error
  const finalSrc = error || !src ? fallbackSrc : src;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#241912]/40" style={style}>
      {/* Skeleton / Placeholder shimmer */}
      {!loaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-[#241912] via-[#2E1E14] to-[#241912] animate-pulse" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={finalSrc}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!error) setError(true);
        }}
        className={`${className} ${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-500`}
        {...props}
      />
    </div>
  );
}
