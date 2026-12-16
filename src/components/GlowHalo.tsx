// A realistic glowing white halo: a ring of pure white light seen slightly from above.
// The front edge is brightest, the back edge softer, with layered white glows and a
// faint warm shadow so it reads on the cream background.
export default function GlowHalo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 110" className={`glow-halo ${className}`} aria-hidden>
      <defs>
        <linearGradient id="haloBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4ddd0" />
          <stop offset=".55" stopColor="#f7f4ee" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="haloSheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".45" stopColor="#fff" stopOpacity="1" />
          <stop offset=".55" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="haloGlowWide" x="-30%" y="-120%" width="160%" height="340%"><feGaussianBlur stdDeviation="12" /></filter>
        <filter id="haloGlowMid" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="4.5" /></filter>
        <filter id="haloGlowTight" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="1.4" /></filter>
        <filter id="haloShade" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      {/* faint warm shadow under the ring so the white reads on cream */}
      <ellipse cx="200" cy="58" rx="160" ry="30" fill="none" stroke="#9c8a68" strokeOpacity=".22" strokeWidth="9" filter="url(#haloShade)" />
      {/* outer white aura */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="#ffffff" strokeWidth="24" filter="url(#haloGlowWide)" />
      {/* soft light ring */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="#ffffff" strokeWidth="12" filter="url(#haloGlowMid)" />
      {/* the halo band: softer at the back, bright at the front */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="url(#haloBand)" strokeWidth="7.5" />
      {/* hot core of light */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="#ffffff" strokeWidth="2.6" filter="url(#haloGlowTight)" />
      {/* bright sheen on the front edge */}
      <path d="M90 77 Q200 98 310 77" fill="none" stroke="url(#haloSheen)" strokeWidth="3.4" strokeLinecap="round" className="glow-halo-sheen" />
    </svg>
  );
}
