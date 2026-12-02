import {
  LOGO_VECTOR_PARTS,
  LOGO_VIEWBOX_ORIGINAL,
  LOGO_VIEWBOX_TIGHT,
  type LogoPartGroup,
  type LogoVectorId,
} from "./logoPaths";

interface CabinetLogoSlotProps {
  variant?: "reversed" | "full-color";
  className?: string;
  viewBoxMode?: "tight" | "original";
  activePart?: LogoPartGroup | null;
  activeId?: LogoVectorId | null;
  withPartIds?: boolean;
}

const PART_GROUPS: readonly LogoPartGroup[] = ["lengkungan", "cahaya", "pilar", "gelombang"];

/**
 * Logo SVG resmi Kabinet Samudra Baswara dengan 11 komponen vektor presisi
 * yang terstruktur dalam 4 kelompok elemen filosofis kabinet.
 */
export function CabinetLogoSlot({
  variant = "reversed",
  className = "h-10 w-10",
  viewBoxMode = "tight",
  activePart = null,
  activeId = null,
  withPartIds = false,
}: CabinetLogoSlotProps) {
  const navyFill = variant === "reversed" ? "var(--paper)" : "var(--navy-800)";
  const goldFill = "var(--gold-500)";
  const viewBox = viewBoxMode === "original" ? LOGO_VIEWBOX_ORIGINAL : LOGO_VIEWBOX_TIGHT;

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label="Simbol Kabinet Samudra Baswara"
      className={className}
    >
      {PART_GROUPS.map((groupName) => {
        const items = LOGO_VECTOR_PARTS.filter((part) => part.group === groupName);
        const groupStyle =
          activePart && !activeId
            ? {
                opacity: activePart === groupName ? 1 : 0.22,
                transition: "opacity 280ms ease",
              }
            : undefined;

        return (
          <g key={groupName} data-part={groupName} style={groupStyle}>
            {items.map((part) => {
              const partStyle = activeId
                ? {
                    opacity: activeId === part.id ? 1 : 0.16,
                    transition: "opacity 200ms ease",
                  }
                : undefined;

              return (
                <g
                  key={part.id}
                  id={withPartIds ? part.id : undefined}
                  data-vector-id={part.id}
                  style={partStyle}
                >
                  <path d={part.d} fill={part.role === "gold" ? goldFill : navyFill} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
