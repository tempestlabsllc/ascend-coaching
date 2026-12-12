import type Stripe from "stripe";
import { stripe } from "@/lib";
import { site, newClientDiscount, type Tier } from "@/config/site";
import { newClientSavingsCents } from "@/new-client-price";

// New-client discount: % off the first month of coaching, applied automatically at
// checkout for anyone who has never had a coaching plan. The coupons live in Stripe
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

/** The Stripe coupon for this plan and term, created once if it's missing. */
export async function newClientCoupon(t: Tier, is3: boolean) {
  const s = stripe!;
  const id = is3 ? `new-client-${newClientDiscount.percent}-3m-${newClientSavingsCents(t)}` : `new-client-${newClientDiscount.percent}-first-month`;
  const existing = await s.coupons.retrieve(id).catch(() => null);
  if (existing && existing.valid) return existing.id;
  const params: Stripe.CouponCreateParams = {
    id,
    name: couponName,
    duration: "once",
    metadata: { created_by: "ascend-site", purpose: "new-client" },
    ...(is3 ? { amount_off: newClientSavingsCents(t), currency: site.currency } : { percent_off: newClientDiscount.percent }),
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
