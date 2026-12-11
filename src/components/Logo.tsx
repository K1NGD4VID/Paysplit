export function LogoMark({ className = "h-7 w-7", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M9 2h14l7 7v14l-7 7H9l-7-7V9z" fill={dark ? "#111" : "#33A7F5"} />
      <path d="M6 27 27 5" stroke={dark ? "#fff" : "#fff"} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className={`text-[17px] font-semibold ${light ? "text-white" : "text-ink-850"}`}>Paysplit</span>
    </span>
  );
}
