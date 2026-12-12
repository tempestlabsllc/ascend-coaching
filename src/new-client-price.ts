import { newClientDiscount, type Tier } from "@/config/site";

// Price math for the new-client discount (safe to use in the browser).

/** Off the first month: on a 3-month plan only one month's worth comes off, not 15% of all three. */
export function newClientSavingsCents(t: Pick<Tier, "priceCents">) {
  return Math.round((t.priceCents * newClientDiscount.percent) / 100);
}

/** Monthly price for the first month after the new-client discount. */
export function firstMonthCents(t: Pick<Tier, "priceCents">) {
  return t.priceCents - newClientSavingsCents(t);
}
