import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import { siteConfig } from "@/lib/site";

interface CabinetLogoLockupProps {
  orientation?: "horizontal" | "vertical";
  surface?: "light" | "dark";
  className?: string;
}

/**
 * Lockup resmi simbol + wordmark display Kabinet Samudra Baswara (horizontal & vertikal).
 */
export function CabinetLogoLockup({
  orientation = "horizontal",
  surface = "light",
  className = "",
}: CabinetLogoLockupProps) {
  const isLight = surface === "light";
  const variant = isLight ? "full-color" : "reversed";
  const titleColor = isLight ? "text-navy-950" : "text-paper";
  const subtitleColor = isLight ? "text-navy-800" : "text-paper/85";
  const metaColor = isLight ? "text-ink-muted" : "text-paper/65";

  if (orientation === "vertical") {
    return (
      <div className={`inline-flex flex-col items-center text-center ${className}`.trim()}>
        <CabinetLogoSlot variant={variant} className="h-24 w-24 sm:h-28 sm:w-28" />
        <p className={`font-display mt-4 text-2xl font-bold tracking-tight ${titleColor}`}>
          {siteConfig.shortName} {siteConfig.campus}
        </p>
        <p className={`font-display mt-1 text-base font-medium italic ${subtitleColor}`}>
          {siteConfig.cabinetName}
        </p>
        <span aria-hidden="true" className="bg-gold-500 mt-3 h-0.5 w-14" />
        <p className={`mt-2 text-[11px] font-semibold tracking-[0.14em] uppercase ${metaColor}`}>
          Periode {siteConfig.period}
        </p>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-4 ${className}`.trim()}>
      <CabinetLogoSlot variant={variant} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
      <div className="flex flex-col leading-tight">
        <p className={`font-display text-lg font-bold tracking-tight sm:text-xl ${titleColor}`}>
          {siteConfig.shortName} {siteConfig.campus}
        </p>
        <p
          className={`font-display mt-0.5 text-sm font-medium italic sm:text-base ${subtitleColor}`}
        >
          {siteConfig.cabinetName}
        </p>
        <p className={`mt-1 text-[11px] font-semibold tracking-[0.12em] uppercase ${metaColor}`}>
          Periode {siteConfig.period}
        </p>
      </div>
    </div>
  );
}
