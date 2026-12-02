interface CabinetLogoSlotProps {
  variant?: "reversed" | "full-color";
  className?: string;
}

/**
 * Slot simbol 4 elemen resmi Kabinet Samudra Baswara sementara sebelum Fase 2
 * (vektorisasi presisi dari file logo asli kabinet).
 */
export function CabinetLogoSlot({
  variant = "reversed",
  className = "h-10 w-10",
}: CabinetLogoSlotProps) {
  const primaryColor = variant === "reversed" ? "var(--paper)" : "var(--navy-800)";
  const secondaryWave = variant === "reversed" ? "var(--navy-300)" : "var(--navy-700)";
  const goldColor = "var(--gold-500)";

  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Simbol Kabinet Samudra Baswara"
      className={className}
    >
      {/* 4. Lengkungan Keemasan */}
      <path
        data-part="lengkungan"
        d="M20 44 A42 42 0 0 1 100 44 A36 36 0 0 0 20 44 Z"
        fill={goldColor}
      />
      {/* 3. Cahaya Keemasan */}
      <path
        data-part="cahaya"
        d="M60 18 L64.5 31.5 L78 36 L64.5 40.5 L60 54 L55.5 40.5 L42 36 L55.5 31.5 Z"
        fill={goldColor}
      />
      {/* 2. Pilar Tegak di Bagian Tengah */}
      <g data-part="pilar" fill={primaryColor}>
        <path d="M51 48 L57 44 L57 84 L51 77 Z" />
        <path d="M69 48 L63 44 L63 84 L69 77 Z" />
      </g>
      {/* 1. Gelombang Samudra */}
      <g data-part="gelombang">
        <path
          d="M22 65 C34 86 53 97 77 91 C87 88 96 81 100 73 C87 81 68 81 51 69 C39 61 31 60 22 65 Z"
          fill={primaryColor}
        />
        <path d="M29 85 C44 101 73 104 94 87 C79 94 56 93 38 81 Z" fill={secondaryWave} />
      </g>
    </svg>
  );
}
