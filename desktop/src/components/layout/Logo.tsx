export function LogoMark({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <circle cx="14" cy="14" r="12.25" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="7.5" y="7.5" width="9" height="9" rx="2.25" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="11.5" y="11.5" width="9" height="9" rx="2.25" fill="currentColor" />
    </svg>
  );
}
