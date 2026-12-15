// Hero background: angelic and calm. Warm white light pours down from above in
// slow, turning rays, gold halo rings float softly at different depths, and fine silver
// lines rise gently to the right (a quiet nod to growth).

import { Halo } from "./Logo";

// Halo rings: position (% of the hero), width (px), tilt (deg), opacity, float delay (s).
const rings = [
  { left: 50, top: 6, w: 680, tilt: 0, o: 0.5, d: 0, cls: "" },
  { left: 82, top: 16, w: 280, tilt: -9, o: 0.75, d: -2, cls: "" },
  { left: 4, top: 93, w: 220, tilt: -6, o: 0.5, d: -1, cls: "hidden md:block" },
  { left: 90, top: 80, w: 170, tilt: 10, o: 0.6, d: -3, cls: "" },
  { left: 46, top: 90, w: 130, tilt: -4, o: 0.45, d: -5, cls: "hidden md:block" },
];

export default function HeroBackground() {
  const lines = Array.from({ length: 9 }, (_, i) => {
    const y = 560 + i * 34;
    return `M -40 ${y} C 380 ${y + 10}, 760 ${y - 40 - i * 4}, 1060 ${y - 170 - i * 6} S 1380 ${y - 430 - i * 4}, 1500 ${y - 520 - i * 2}`;
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-white">
      <div className="heaven-sky" />
      <div className="heaven-rays" />
      <div className="heaven-light" />
      {rings.map((r, i) => (
        <div key={i} className={`hero-ring ${r.cls}`} style={{ left: `${r.left}%`, top: `${r.top}%`, width: r.w, opacity: r.o, transform: `translate(-50%, -50%) rotate(${r.tilt}deg)` }}>
          <Halo className="w-full" style={{ animationDelay: `${r.d}s` }} />
        </div>
      ))}

      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="hero-lines absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="lineFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#111111" stopOpacity="0" />
            <stop offset="0.45" stopColor="#111111" stopOpacity="0.1" />
            <stop offset="1" stopColor="#111111" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="url(#lineFade)" strokeWidth={i === 4 ? 1.6 : 1} />
        ))}
      </svg>

      {/* soft fade so the bottom meets the page cleanly */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-white" />
    </div>
  );
}
