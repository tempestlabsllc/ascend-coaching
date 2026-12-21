import type Stripe from "stripe";
import { stripe } from "@/lib";
import { newClientDiscount } from "@/config/site";

// New-client discount: % off the first month of coaching. Visitors enter their email in
// the pop-up and get a one-time code by email (see issueNewClientCode). The coupons live in Stripe
// (Dashboard → Product catalog → Coupons) and are created here the first time they're
// needed, so nothing has to be set up by hand.

// Statuses that mean someone really started a plan before (a failed first payment doesn't count).
const STARTED: Stripe.Subscription.Status[] = ["active", "trialing", "past_due", "unpaid", "canceled", "paused"];

/** true when this email has never had a coaching plan. */
export async function isNewClient(email: string) {
  if (!stripe) return false;
  const variants = [...new Set([email.trim(), email.trim().toLowerCase()])].filter(Boolean);
  const seen = new Set<string>();
  for (const e of variants) {
    const customers = await stripe.customers.list({ email: e, limit: 20 });
    for (const c of customers.data) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      const subs = await stripe.subscriptions.list({ customer: c.id, status: "all", limit: 20 });
      if (subs.data.some((s) => STARTED.includes(s.status))) return false;
    }
  }
  return true;
}

const couponName = `New client: ${newClientDiscount.percent}% off first month`;

/** The Stripe coupon, created once if it's missing. */
export async function newClientCoupon() {
  const s = stripe!;
  const id = `new-client-${newClientDiscount.percent}-first-month`;
  const existing = await s.coupons.retrieve(id).catch(() => null);
  if (existing && existing.valid) return existing.id;
  const params: Stripe.CouponCreateParams = {
    id,
    name: couponName,
    duration: "once",
    metadata: { created_by: "ascend-site", purpose: "new-client" },
    percent_off: newClientDiscount.percent,
  };
  try {
    return (await s.coupons.create(params)).id;
  } catch (e) {
    // Created at the same moment by another checkout.
    const again = await s.coupons.retrieve(id).catch(() => null);
    if (again?.valid) return again.id;
    throw e;
  }
}

// Emailed codes: a visitor enters their email, and if they've never had a plan they get
// their own one-time code (max 1 use) for the coupon above. The coupon's duration is
// "once", so it only takes the % off the first month; renewals are full price.
// One code per email: asking again re-sends the same unused code.

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid typos
function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `NEW${newClientDiscount.percent}-${Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("")}`;
}

/** Finds this email's earlier code. Returns it while unused, or "used" once redeemed. */
async function existingCode(couponId: string, email: string) {
  let n = 0;
  for await (const p of stripe!.promotionCodes.list({ coupon: couponId, limit: 100 })) {
    if (p.metadata?.email === email) {
      if (p.times_redeemed > 0) return "used" as const;
      if (!p.active) continue;
      return p.code;
    }
    if (++n >= 2000) break;
  }
  return null;
}

export type IssueResult = { ok: true; code: string } | { ok: false; reason: "not-new" | "used" };

/** Creates (or finds) the one-time new-client code for this email. */
export async function issueNewClientCode(rawEmail: string): Promise<IssueResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!(await isNewClient(email))) return { ok: false, reason: "not-new" };
  const couponId = await newClientCoupon();
  const found = await existingCode(couponId, email);
  if (found === "used") return { ok: false, reason: "used" };
  if (found) return { ok: true, code: found };
  for (let i = 0; i < 3; i++) {
    try {
      const p = await stripe!.promotionCodes.create({
        promotion: { type: "coupon", coupon: couponId },
        code: randomCode(),
        max_redemptions: 1,
        metadata: { created_by: "ascend-site", purpose: "new-client", email },
      });
      return { ok: true, code: p.code };
    } catch (e) {
      if (i === 2) throw e; // a clash with an existing code is astronomically rare; retry anyway
    }
  }
  throw new Error("unreachable");
}
