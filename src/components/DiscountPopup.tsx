"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { newClientDiscount } from "@/config/site";

// Pop-up announcing the new-client discount. Shows once per visitor (a few seconds
// after they land), and never on client-only pages like admin, check-in or manage.
const KEY = "ascend-discount-popup-seen";
const HIDDEN_ON = ["/admin", "/manage", "/check-in", "/intake", "/success", "/book"];

export default function DiscountPopup() {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!newClientDiscount.enabled || HIDDEN_ON.some((p) => path.startsWith(p))) return;
    try { if (localStorage.getItem(KEY)) return; } catch { return; }
    const t = setTimeout(() => setOpen(true), 3000);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    try { localStorage.setItem(KEY, "1"); } catch {}
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="discount-popup-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-2xl"
      >
        <button type="button" onClick={close} aria-label="Close" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-black/50 hover:bg-black/5 hover:text-ink">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">New Client Offer</p>
        <h2 id="discount-popup-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink">First time client?</h2>
        <p className="mt-2 text-lg text-black/75">Receive <strong className="text-ink">{newClientDiscount.percent}% off</strong> your first month.</p>
        <p className="mt-2 text-sm text-black/55">Applied automatically at checkout. No code needed.</p>
        <a href="/coaching" onClick={close} className="btn-primary mt-6 inline-flex w-full justify-center">See Coaching Plans</a>
        <button type="button" onClick={close} className="mt-3 text-sm font-medium text-black/50 hover:text-ink">No thanks</button>
      </div>
    </div>
  );
}
