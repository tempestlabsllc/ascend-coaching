"use client";
import { useEffect, useRef, useState } from "react";

type Counts = { instagram: number; tiktok: number };

// Tweens the shown number to `to`: from 0 the first time it scrolls into view, then from the
// current value whenever a fresh count arrives.
function LiveNumber({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const [n, setN] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    const from = shown.current, t0 = performance.now(), duration = from === 0 ? 1600 : 900;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      shown.current = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      setN(shown.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, seen]);
  return <span ref={ref}>{n.toLocaleString("en-US")}</span>;
}

// Instagram and TikTok follower tiles that refresh themselves every minute.
export default function LiveFollowers({ initial, links }: { initial: Counts; links: { instagram: string; tiktok: string } }) {
  const [counts, setCounts] = useState(initial);
  useEffect(() => {
    let stop = false;
    const load = () => fetch("/api/followers").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!stop && d && typeof d.instagram === "number" && typeof d.tiktok === "number") setCounts({ instagram: d.instagram, tiktok: d.tiktok });
    }).catch(() => {});
    load();
    const id = setInterval(() => { if (document.visibilityState === "visible") load(); }, 60_000);
    return () => { stop = true; clearInterval(id); };
  }, []);
  return (
    <>
      {([["instagram", "Instagram"], ["tiktok", "TikTok"]] as const).map(([k, label]) => (
        <a key={k} href={links[k]} target="_blank" rel="noopener" className="lift relative rounded-2xl border border-black/10 bg-card p-6 text-center">
          <span className="absolute right-3 top-3 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-black/50">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" /></span>
            Live
          </span>
          <p className="text-4xl font-black text-brand sm:text-5xl"><LiveNumber to={counts[k]} /></p>
          <p className="mt-1 text-sm text-black/60">followers on {label}</p>
        </a>
      ))}
    </>
  );
}
