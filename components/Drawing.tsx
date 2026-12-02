// Small drawing-set furniture: north arrow, scale bar, revision dots, arrow.

export function NorthArrow({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="28"
      height="40"
      viewBox="0 0 28 40"
      fill="none"
      role="img"
      aria-label="North arrow"
    >
      <circle cx="14" cy="22" r="11" stroke="currentColor" strokeWidth="1" />
      <path d="M14 8 L19 30 L14 26 L9 30 Z" fill="currentColor" />
      <text x="14" y="6" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="currentColor">
        N
      </text>
    </svg>
  );
}

export function ScaleBar({ label = "1:100", className = "" }: { label?: string; className?: string }) {
  // Five 1 m divisions at 1:100 → 10 mm each, drawn at 12 px.
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <svg width="72" height="10" viewBox="0 0 72 10" aria-hidden="true">
        <rect x="0.5" y="2.5" width="71" height="5" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="0.5" y="2.5" width="12" height="5" fill="currentColor" />
        <rect x="24.5" y="2.5" width="12" height="5" fill="currentColor" />
        <rect x="48.5" y="2.5" width="12" height="5" fill="currentColor" />
      </svg>
      <span className="mono leading-none">{label}</span>
    </div>
  );
}

export function RevisionDots({ count = 3, filled = 3 }: { count?: number; filled?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="block h-[5px] w-[5px] rounded-full border border-current"
          style={{ background: i < filled ? "currentColor" : "transparent" }}
        />
      ))}
    </span>
  );
}

export function Arrow({ dir = "right" }: { dir?: "right" | "down" | "left" }) {
  const rot = dir === "down" ? 90 : dir === "left" ? 180 : 0;
  return (
    <svg
      className="arrow"
      width="14"
      height="10"
      viewBox="0 0 14 10"
      fill="none"
      aria-hidden="true"
      style={{ transform: rot ? `rotate(${rot}deg)` : undefined }}
    >
      <path d="M0 5h12.5M8.5 1l4 4-4 4" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Section sheet marker, e.g. "A-02 / Selected work". */
export function Sheet({ code, title }: { code: string; title: string }) {
  return (
    <p className="mono flex items-center gap-3 text-stone-ink">
      <span className="sheet-code">{code}</span>
      <span aria-hidden="true" className="h-px w-6 bg-[var(--color-hairline)]" />
      <span>{title}</span>
    </p>
  );
}
