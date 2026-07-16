export function KnotDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="hairline w-16 sm:w-28" />
      <svg width="34" height="20" viewBox="0 0 34 20" fill="none" className="shrink-0">
        <path
          d="M9 10c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8"
          stroke="var(--color-gold)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M25 10c0 4.4-3.6 8-8 8s-8-3.6-8-8 3.6-8 8-8"
          stroke="var(--color-gold)"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.55"
        />
        <circle cx="17" cy="10" r="1.6" fill="var(--color-gold)" />
      </svg>
      <span className="hairline w-16 sm:w-28" />
    </div>
  );
}
