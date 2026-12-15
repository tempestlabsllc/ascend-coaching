// A realistic glowing halo: a ring of warm white light seen slightly from above.
// The front edge is brighter than the back, with layered soft glows around it.
export default function GlowHalo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 110" className={`glow-halo ${className}`} aria-hidden>
      <defs>
        <linearGradient id="haloBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9a663" stopOpacity=".85" />
          <stop offset=".45" stopColor="#f1d79a" />
          <stop offset=".8" stopColor="#fff4d6" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="haloSheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".55" stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="haloGlowWide" x="-30%" y="-120%" width="160%" height="340%"><feGaussianBlur stdDeviation="14" /></filter>
        <filter id="haloGlowMid" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="haloGlowTight" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>
      {/* outer warm aura */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="#eccb85" strokeOpacity=".5" strokeWidth="20" filter="url(#haloGlowWide)" />
      {/* soft light ring */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="#f8e3b0" strokeWidth="13" filter="url(#haloGlowMid)" />
      {/* the halo band: dimmer at the back, bright at the front */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="url(#haloBand)" strokeWidth="8" />
      {/* hot core of light */}
      <ellipse cx="200" cy="55" rx="160" ry="30" fill="none" stroke="#ffffff" strokeWidth="2.4" filter="url(#haloGlowTight)" />
      {/* bright sheen on the front edge */}
      <path d="M90 77 Q200 98 310 77" fill="none" stroke="url(#haloSheen)" strokeWidth="3.2" strokeLinecap="round" className="glow-halo-sheen" />
    </svg>
  );
}
