// Hero background: angelic and soft. A warm cream sky with light pouring down from
// above, three interlocking 3D champagne rings turning slowly in the light, and soft
// pools of white light that fade into the page.

export function Rings3D({ className = "" }: { className?: string }) {
  return (
    <div className={`rings3d-stage ${className}`} aria-hidden>
      <div className="rings3d">
        <span className="ring3d ring3d-a" />
        <span className="ring3d ring3d-b" />
        <span className="ring3d ring3d-c" />
      </div>
    </div>
  );
}

export default function HeroBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="heaven-sky" />
      <div className="heaven-rays" />
      <div className="heaven-light" />

      {/* soft light pools and a glow the page rises out of */}
      <div className="heaven-pool heaven-pool-1" />
      <div className="heaven-pool heaven-pool-2" />

      <Rings3D className="hero-rings" />

      <div className="heaven-floor" />
    </div>
  );
}
