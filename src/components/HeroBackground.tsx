// Hero background: "silk and stage". A warm cream sky with slow aurora light,
// two sweeping ribbons of fine champagne silk lines that gently undulate, a
// perspective stage floor fading into a glowing horizon, a soft spotlight that
// follows the cursor (--mx/--my from LiveEffects), and a whisper of film grain.

// Fine silk lines: each ribbon is many parallel curves that fan out slightly.
function ribbon(n: number, y0: number, spread: number, amp: number, phase: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const y = y0 + t * spread;
    const a = amp * (0.6 + t * 0.8);
    const p = phase + t * 0.9;
    const c1 = y - a * Math.cos(p);
    const c2 = y + a * Math.sin(p + 0.6);
    return `M -200 ${(y + a * 0.25).toFixed(1)} C 400 ${c1.toFixed(1)}, 1100 ${c2.toFixed(1)}, 1800 ${(y - a * 0.35).toFixed(1)}`;
  });
}
const silkA = ribbon(34, 470, 150, 230, 0.2);
const silkB = ribbon(26, 250, 120, 170, 2.1);

export default function HeroBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="silk-sky" />
      <div className="silk-aurora silk-aurora-1" />
      <div className="silk-aurora silk-aurora-2" />
      <div className="silk-aurora silk-aurora-3" />

      <svg className="silk-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="silkStroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b9a274" stopOpacity="0" />
            <stop offset=".25" stopColor="#a68b5b" stopOpacity=".85" />
            <stop offset=".55" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset=".8" stopColor="#8f7646" stopOpacity=".8" />
            <stop offset="1" stopColor="#a68b5b" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="silk-ribbon silk-ribbon-a" stroke="url(#silkStroke)" fill="none" strokeWidth="1.5">
          {silkA.map((d, i) => <path key={i} d={d} />)}
        </g>
        <g className="silk-ribbon silk-ribbon-b" stroke="url(#silkStroke)" fill="none" strokeWidth="1.2">
          {silkB.map((d, i) => <path key={i} d={d} />)}
        </g>
      </svg>

      <div className="silk-stage"><div className="silk-grid" /></div>
      <div className="silk-horizon" />
      <div className="silk-spot" />
      <div className="silk-grain" />
      <div className="silk-floor" />
    </div>
  );
}
