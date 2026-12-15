// Hero background: angelic and soft. A warm cream sky with light pouring down from
// above, a few pale champagne halo rings floating at different depths, and soft
// pools of white light that fade into the page.
import { Halo } from "./Logo";

// Halo rings: position (% of the hero), width (px), tilt (deg), opacity, float delay (s).
const rings = [
  { left: 50, top: 7, w: 620, tilt: 0, o: 0.45, d: 0, cls: "" },
  { left: 84, top: 20, w: 230, tilt: -9, o: 0.55, d: -2, cls: "hidden sm:block" },
  { left: 10, top: 24, w: 150, tilt: 8, o: 0.4, d: -4, cls: "hidden lg:block" },
];

export default function HeroBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="heaven-sky" />
      <div className="heaven-rays" />
      <div className="heaven-light" />

      {rings.map((r, i) => (
        <div key={i} className={`hero-ring ${r.cls}`} style={{ left: `${r.left}%`, top: `${r.top}%`, width: r.w, opacity: r.o, transform: `translate(-50%, -50%) rotate(${r.tilt}deg)` }}>
          <Halo className="w-full" style={{ animationDelay: `${r.d}s` }} />
        </div>
      ))}

      {/* soft light pools and a glow the page rises out of */}
      <div className="heaven-pool heaven-pool-1" />
      <div className="heaven-pool heaven-pool-2" />
      <div className="heaven-floor" />
    </div>
  );
}
