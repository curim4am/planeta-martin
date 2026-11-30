/** Logo Planéty Martin: planéta s prstencom, ktorý kreslí písmeno M. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id="lm-p" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#B8FFF0" />
          <stop offset=".45" stopColor="#3FF0C9" />
          <stop offset="1" stopColor="#1B6F8F" />
        </radialGradient>
      </defs>
      <path d="M6 40 Q32 54 58 30" stroke="#FF8A3D" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".55" />
      <circle cx="32" cy="32" r="19" fill="url(#lm-p)" />
      <path d="M22.5 40 V25.5 L32 34 L41.5 25.5 V40" stroke="#060914" strokeWidth="4.2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M6 40 Q20 46 34 43" stroke="#FF8A3D" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="52" cy="12" r="2.4" fill="#FFD166" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={compact ? 34 : 42} />
      <span className="leading-none">
        <span className="block font-display text-[11px] font-medium tracking-[0.18em] text-mist">PLANÉTA</span>
        <span className="block font-display text-[19px] font-black tracking-tight">MARTIN</span>
      </span>
    </span>
  );
}
