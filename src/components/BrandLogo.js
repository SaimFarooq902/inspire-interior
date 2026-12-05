export function BrandMonogram({ className = "w-10 h-10", variant = "gold", withGlow = false }) {
  // Architectural Woodwork Monogram:
  // Combines a solid wood entrance door portal, geometric wood-grain chevron,
  // architectural pediment arch/lintel, and interlaced luxury "II" (Inspire Interiors) monogram.
  const strokeClass = variant === "dark" ? "#1E1B18" : variant === "white" ? "#FFFFFF" : "#C5A059";
  const accentClass = variant === "dark" ? "#513522" : variant === "white" ? "#E8D7B7" : "#E8D7B7";

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {withGlow && (
        <div className="absolute inset-0 rounded-full blur-md opacity-35 bg-[#C5A059]/40 pointer-events-none" />
      )}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10"
        aria-label="Inspire Interiors Monogram"
      >
        <defs>
          <linearGradient id="monogramGoldGrad" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F4E4C1" />
            <stop offset="45%" stopColor="#C5A059" />
            <stop offset="85%" stopColor="#8B5A2B" />
            <stop offset="100%" stopColor="#C5A059" />
          </linearGradient>
          <linearGradient id="woodBevel" x1="30" y1="20" x2="90" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Outer Architectural Framing Octagon/Shield */}
        <rect
          x="8"
          y="8"
          width="104"
          height="104"
          rx="14"
          stroke={variant === "gold" ? "url(#monogramGoldGrad)" : strokeClass}
          strokeWidth="2.5"
          fill="none"
        />
        {/* Inner Precision Inset */}
        <rect
          x="14"
          y="14"
          width="92"
          height="92"
          rx="10"
          stroke={accentClass}
          strokeWidth="0.8"
          strokeOpacity="0.55"
          strokeDasharray="3 2"
        />

        {/* Classical Architectural Door Pediment / Lintel */}
        <path
          d="M26 30 L60 17 L94 30"
          stroke={variant === "gold" ? "url(#monogramGoldGrad)" : strokeClass}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="22" r="2.2" fill={accentClass} />

        {/* Master Door Portal Frame */}
        <path
          d="M32 32 H88 V98 H32 Z"
          stroke={variant === "gold" ? "url(#monogramGoldGrad)" : strokeClass}
          strokeWidth="2"
          fill="none"
        />

        {/* Architectural Chamfer & Wood Grain Chevron Inlay */}
        <path
          d="M60 32 V98"
          stroke={accentClass}
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        {/* Wood grain herringbone subtle lines */}
        <path d="M42 46 L60 56 L78 46" stroke={accentClass} strokeWidth="1" strokeOpacity="0.5" strokeLinecap="round" />
        <path d="M42 62 L60 72 L78 62" stroke={accentClass} strokeWidth="1" strokeOpacity="0.5" strokeLinecap="round" />
        <path d="M42 78 L60 88 L78 78" stroke={accentClass} strokeWidth="1" strokeOpacity="0.5" strokeLinecap="round" />

        {/* Interlaced Luxury "II" (Inspire Interiors) Pillars */}
        {/* First "I" Pillar */}
        <path
          d="M44 42 H54 M49 42 V88 M44 88 H54"
          stroke={variant === "gold" ? "url(#monogramGoldGrad)" : strokeClass}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Second "I" Pillar */}
        <path
          d="M66 42 H76 M71 42 V88 M66 88 H76"
          stroke={variant === "gold" ? "url(#monogramGoldGrad)" : strokeClass}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Threshold Base */}
        <path
          d="M22 98 H98"
          stroke={variant === "gold" ? "url(#monogramGoldGrad)" : strokeClass}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M28 103 H92"
          stroke={accentClass}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function BrandLogoHorizontal({ className = "h-10", variant = "gold", withTagline = true }) {
  const textColor = variant === "dark" ? "text-[#1E1B18]" : "text-[#F7F3EE]";
  const subColor = variant === "dark" ? "text-[#81766B]" : "text-[#C5A059]/90";

  return (
    <div className={`brand-logo-horizontal grid grid-cols-[32px_minmax(0,1fr)] items-center gap-2.5 sm:gap-3.5 group select-none flex-1 min-w-0 ${className}`}>
      <BrandMonogram className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 group-hover:scale-105 transition-transform duration-300" variant={variant} />
      <div className="flex flex-col justify-center leading-none min-w-0">
        <span
          className={`header-brand-name font-serif text-base sm:text-lg lg:text-xl tracking-[0.04em] sm:tracking-[0.05em] font-medium uppercase whitespace-nowrap ${textColor}`}
          style={{ display: "block", width: "100%", maxWidth: "none", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}
        >
          INSPIRE INTERIORS
        </span>
        {withTagline && (
          <span className={`header-brand-tagline hidden sm:block text-[7.5px] lg:text-[8.5px] tracking-[0.25em] lg:tracking-[0.32em] uppercase font-semibold mt-1 whitespace-nowrap ${subColor}`}>
            Architectural Woodwork &amp; Bespoke Living
          </span>
        )}
      </div>
    </div>
  );
}
