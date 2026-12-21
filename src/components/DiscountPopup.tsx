"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { newClientDiscount } from "@/config/site";

// Pop-up for the new-client discount. Shows once per visitor (a few seconds after they
// land), and never on client-only pages like admin, check-in or manage. Visitors enter
// their email and get a one-time code emailed to them. Other components can open it
// with openDiscountPopup().
const KEY = "ascend-discount-popup-seen";
const HIDDEN_ON = ["/admin", "/manage", "/check-in", "/intake", "/success", "/book"];
const OPEN_EVENT = "ascend:open-discount";

export function openDiscountPopup() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export default function DiscountPopup() {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!newClientDiscount.enabled || HIDDEN_ON.some((p) => path.startsWith(p))) return;
    try { if (localStorage.getItem(KEY)) return; } catch { return; }
    const t = setTimeout(() => setOpen(true), 3000);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    const show = () => newClientDiscount.enabled && setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending"); setMsg(null);
    try {
      const res = await fetch("/api/new-client-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setState("sent");
        try { localStorage.setItem(KEY, "1"); } catch {}
      } else {
        setState("idle"); setMsg(data.message || "Something went wrong. Please try again.");
      }
    } catch {
      setState("idle"); setMsg("Something went wrong. Please try again.");
    }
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
        {state === "sent" ? (
          <>
            <h2 id="discount-popup-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink">Check your email</h2>
            <p className="mt-2 text-lg text-black/75">Your <strong className="text-ink">{newClientDiscount.percent}% off</strong> code is on its way to <strong className="text-ink break-words">{email}</strong>.</p>
            <p className="mt-2 text-sm text-black/55">Enter it at checkout under &ldquo;Add promotion code&rdquo;. It works once, on your first month. Not there? Check spam.</p>
            <a href="/coaching" onClick={close} className="btn-primary mt-6 inline-flex w-full justify-center">See Coaching Plans</a>
          </>
        ) : (
          <>
            <h2 id="discount-popup-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink">First time client?</h2>
            <p className="mt-2 text-lg text-black/75">Receive <strong className="text-ink">{newClientDiscount.percent}% off</strong> your first month.</p>
            <p className="mt-2 text-sm text-black/55">Enter your email and we&apos;ll send you your code.</p>
            <form onSubmit={submit} className="mt-5">
              <label htmlFor="discount-email" className="sr-only">Your email</label>
              <input
                id="discount-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-ink outline-none focus:border-brand"
              />
              <button type="submit" disabled={state === "sending"} className="btn-primary mt-3 inline-flex w-full justify-center">
                {state === "sending" ? "Sending…" : "Email My Code"}
              </button>
              {msg && <p className="mt-2 text-sm text-brand">{msg}</p>}
            </form>
          </>
        )}
        <button type="button" onClick={close} className="mt-3 text-sm font-medium text-black/50 hover:text-ink">{state === "sent" ? "Close" : "No thanks"}</button>
      </div>
    </div>
  );
}
