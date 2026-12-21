"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Site-wide live effects: scroll-reveal for [data-reveal], a scroll progress bar,
// and cursor-tracking (--mx/--my) for any [data-spot] element.
export default function LiveEffects() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => io.observe(el));

    const bar = document.getElementById("scroll-bar");
    const root = document.documentElement;
    // Background sparkles rise as you scroll, each at its own speed, and wrap
    // around the screen so they never run out. Skipped for reduced motion.
    const sparks = Array.from(document.querySelectorAll<HTMLElement>(".page-chev-wrap"));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Travel counts scroll distance in either direction, so sparkles only ever rise.
    let travel = 0, lastY = scrollY;
    const moveSparks = () => {
      if (still) return;
      travel += Math.abs(scrollY - lastY);
      lastY = scrollY;
      const span = innerHeight + 80;
      for (const el of sparks) {
        const y0 = Number(el.dataset.y) * innerHeight;
        const y = ((((y0 - travel * Number(el.dataset.k)) % span) + span) % span) - 40;
        el.style.transform = `translate3d(0, ${(y - y0).toFixed(1)}px, 0)`;
      }
    };
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const h = root.scrollHeight - innerHeight;
        const p = h > 0 ? scrollY / h : 0;
        bar?.style.setProperty("--sp", String(p));
        root.style.setProperty("--sy", String(Math.round(scrollY))); // live background parallax
        root.style.setProperty("--sp", p.toFixed(4));
        moveSparks();
      });
    };
    const onMove = (e: PointerEvent) => {
      document.querySelectorAll<HTMLElement>("[data-spot]").forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("pointermove", onMove); };
  }, [path]);
  return <div id="scroll-bar" className="scroll-bar" aria-hidden />;
}
