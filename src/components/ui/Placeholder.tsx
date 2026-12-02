interface PlaceholderProps {
  text: string;
  variant?: "inline" | "block" | "photo";
  surface?: "light" | "dark";
  aspectClass?: string;
  className?: string;
}

const isDev = process.env.NODE_ENV !== "production";

function DevBadge() {
  if (!isDev) return null;
  return (
    <span className="bg-gold-500 text-navy-950 inline-flex shrink-0 items-center rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase">
      PLACEHOLDER
    </span>
  );
}

export function Placeholder({
  text,
  variant = "block",
  surface = "light",
  aspectClass = "aspect-[16/10]",
  className = "",
}: PlaceholderProps) {
  if (variant === "photo") {
    return (
      <div
        className={`bg-navy-900 border-line-dark text-paper relative flex w-full flex-col justify-between border p-4 sm:p-5 ${aspectClass} ${className}`.trim()}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-gold-400 font-mono text-[11px] tracking-widest uppercase">
            Slot Media
          </span>
          <DevBadge />
        </div>
        <p className="font-mono text-xs leading-relaxed text-paper/85 sm:text-sm">{text}</p>
      </div>
    );
  }

  if (variant === "inline") {
    const inlineClasses =
      surface === "dark"
        ? "border-line-dark bg-navy-900/70 text-paper"
        : "border-line bg-paper-2 text-ink";

    return (
      <span
        className={`inline-flex flex-wrap items-center gap-2 rounded-xs border px-2 py-0.5 font-mono text-xs ${inlineClasses} ${className}`.trim()}
      >
        <DevBadge />
        <span>{text}</span>
      </span>
    );
  }

  const blockClasses =
    surface === "dark"
      ? "border-line-dark bg-navy-900/60 text-paper"
      : "border-line bg-paper-2 text-ink";

  return (
    <div className={`border p-4 sm:p-5 ${blockClasses} ${className}`.trim()}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={`font-mono text-[11px] tracking-widest uppercase ${
            surface === "dark" ? "text-navy-300" : "text-ink-muted"
          }`}
        >
          Menunggu Konten Resmi
        </span>
        <DevBadge />
      </div>
      <p className="text-body measure font-mono text-xs sm:text-sm">{text}</p>
    </div>
  );
}
