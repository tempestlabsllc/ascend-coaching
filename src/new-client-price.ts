import { newClientDiscount, type Tier } from "@/config/site";

// Price math for the new-client discount (safe to use in the browser).

/** How much a new client saves on their first month. */
export function newClientSavingsCents(t: Pick<Tier, "priceCents">) {
  return Math.round((t.priceCents * newClientDiscount.percent) / 100);
}

/** Monthly price for the first month after the new-client discount. */
export function firstMonthCents(t: Pick<Tier, "priceCents">) {
  return t.priceCents - newClientSavingsCents(t);
}
