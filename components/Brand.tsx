export function Brand({ size = 26 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <circle cx="16" cy="16" r="13" stroke="hsl(var(--teal))" strokeWidth="2.2" fill="hsl(var(--teal) / 0.08)" />
        {/* compass needle */}
        <path d="M16 6 L19 16 L16 26 L13 16 Z" fill="hsl(var(--gold))" />
        <path d="M16 6 L19 16 L16 16 Z" fill="hsl(var(--gold-deep))" />
        <circle cx="16" cy="16" r="1.6" fill="hsl(var(--navy))" />
      </svg>
      <span className="display text-ink" style={{ fontSize: size * 0.72 }}>
        Compass
      </span>
    </div>
  );
}
