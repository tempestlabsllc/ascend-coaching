// Hero background: angelic and soft. A warm cream sky with light pouring down from
// above, and soft
// pools of white light that fade into the page.

export default function HeroBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="heaven-sky" />
      <div className="heaven-rays" />
      <div className="heaven-light" />

      {/* soft light pools and a glow the page rises out of */}
      <div className="heaven-pool heaven-pool-1" />
      <div className="heaven-pool heaven-pool-2" />

      <div className="heaven-floor" />
    </div>
  );
}
