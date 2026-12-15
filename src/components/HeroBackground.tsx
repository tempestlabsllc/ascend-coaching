// Hero background: angelic and soft. A warm cream sky with light pouring down from
// above, a few pale champagne halo rings floating at different depths, slow-drifting
// clouds, and a bank of soft white clouds the page rises out of.
import { Halo } from "./Logo";

// Halo rings: position (% of the hero), width (px), tilt (deg), opacity, float delay (s).
const rings = [
  { left: 50, top: 7, w: 620, tilt: 0, o: 0.45, d: 0, cls: "" },
  { left: 84, top: 20, w: 230, tilt: -9, o: 0.55, d: -2, cls: "hidden sm:block" },
  { left: 10, top: 24, w: 150, tilt: 8, o: 0.4, d: -4, cls: "hidden lg:block" },
];

// A cloud: overlapping soft puffs. cx/cy/r in a 200x100 box.
const puffs = [
  [40, 70, 28], [70, 55, 34], [105, 48, 40], [140, 58, 32], [165, 72, 24], [100, 75, 30],
];
function Cloud({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 100" className={className} style={style} aria-hidden>
      <g fill="#ffffff">{puffs.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}<rect x="30" y="70" width="140" height="30" rx="15" /></g>
    </svg>
  );
}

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

      {/* drifting clouds */}
      <Cloud className="heaven-cloud" style={{ top: "14%", width: 260, animationDuration: "95s", animationDelay: "-20s", opacity: 0.7 }} />
      <Cloud className="heaven-cloud" style={{ top: "38%", width: 340, animationDuration: "120s", animationDelay: "-70s", opacity: 0.55 }} />
      <Cloud className="heaven-cloud hidden md:block" style={{ top: "58%", width: 220, animationDuration: "80s", animationDelay: "-45s", opacity: 0.65 }} />

      {/* cloud bank along the bottom */}
      <div className="cloud-bank">
        <Cloud className="absolute -bottom-10 -left-16 w-[520px]" />
        <Cloud className="absolute -bottom-16 left-[22%] w-[600px]" />
        <Cloud className="absolute -bottom-12 left-[52%] w-[520px]" />
        <Cloud className="absolute -bottom-14 -right-20 w-[560px]" />
      </div>
    </div>
  );
}
