// Site-wide live background. Sits behind every page: soft brand-colour glows that
// drift slowly and shift with scroll (parallax via --sy, set in LiveEffects), plus
// twinkling four-point sparkles that glide upward as you scroll (either direction) (each at its own depth, wrapping
// around the screen; positions set in LiveEffects). Pure CSS transforms,
// no blur filters, so it stays smooth on phones. Off for prefers-reduced-motion.
// 26 particles from a fixed seed, so server and browser render the same set.
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const particles = Array.from({ length: 26 }, () => ({
  left: `${(rnd() * 98 + 1).toFixed(1)}%`,
  size: +(12 + rnd() * 16).toFixed(1),
  speed: +(0.2 + rnd() * 0.7).toFixed(2),
  y: +rnd().toFixed(3),
  deep: rnd() < 0.35,
  tw: `${(2.4 + rnd() * 3.2).toFixed(1)}s`,
  twd: `-${(rnd() * 5).toFixed(1)}s`,
}));

export default function PageBackground() {
  return (
    <div aria-hidden className="page-bg">
      <div className="page-glow page-glow-1" />
      <div className="page-glow page-glow-2" />
      <div className="page-glow page-glow-3" />
      {particles.map((c, i) => (
        <span key={i} className="page-chev-wrap" data-k={c.speed} data-y={c.y} style={{ left: c.left, top: `${c.y * 100}%` }}>
          <i className="page-particle" style={{ width: c.size, height: c.size }}>
            <b className={`page-sparkle${c.deep ? " deep" : ""}`} style={{ animationDuration: c.tw, animationDelay: c.twd }} />
          </i>
        </span>
      ))}
    </div>
  );
}
