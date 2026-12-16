// A glowing 3D halo: a solid ring of white light, built from stacked layers so it has
// real thickness, tilted in perspective and slowly turning so the highlights move.
// A soft white aura glows around it.
const LAYERS = 14;

export default function GlowHalo({ className = "" }: { className?: string }) {
  return (
    <div className={`halo3d-stage ${className}`} aria-hidden>
      <div className="halo3d-aura" />
      <div className="halo3d-tilt">
        <div className="halo3d-spin">
          {Array.from({ length: LAYERS }, (_, i) => {
            // tube cross-section: layers near the middle are wider, edges narrower
            const t = (i / (LAYERS - 1)) * 2 - 1; // -1..1
            const swell = Math.sqrt(1 - t * t);
            return (
              <span
                key={i}
                className="halo3d-layer"
                style={{
                  transform: `translateZ(${(t * 9).toFixed(2)}px)`,
                  ["--grow" as string]: `${(swell * 6).toFixed(2)}px`,
                  ["--shade" as string]: (0.55 + 0.45 * swell).toFixed(2),
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
