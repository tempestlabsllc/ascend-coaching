"use client";
import { useState } from "react";

export default function BuyButton({
  kind, id, label, className = "btn-primary w-full", term, askEmail = false, emailNote,
}: {
  kind: "tier" | "guide"; id: string; label: string; className?: string; term?: "monthly" | "3month";
  /** Ask for an email before checkout (coaching plans: used for the new-client discount). */
  askEmail?: boolean;
  emailNote?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");

  async function go() {
    setLoading(true); setMsg(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, term, ...(askEmail ? { email } : {}) }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else setMsg(data.message || "Something went wrong.");
    } catch {
      setMsg("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (askEmail && open) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); go(); }}>
        <label className="block text-left text-sm font-medium text-black/70" htmlFor={`email-${id}`}>Your email</label>
        <input
          id={`email-${id}`}
          type="email"
          required
          autoFocus
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-ink outline-none focus:border-brand"
        />
        {emailNote && <p className="mt-2 text-left text-xs text-black/55">{emailNote}</p>}
        <button type="submit" disabled={loading} className={`${className} mt-3`}>
          {loading ? "Loading…" : "Continue to checkout"}
        </button>
        {msg && <p className="mt-2 text-sm text-brand">{msg}</p>}
      </form>
    );
  }

  return (
    <div>
      <button onClick={askEmail ? () => setOpen(true) : go} disabled={loading} className={className}>
        {loading ? "Loading…" : label}
      </button>
      {msg && <p className="mt-2 text-sm text-brand">{msg}</p>}
    </div>
  );
}
