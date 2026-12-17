/**
 * Delivery estimate, worked out from the real fulfilment numbers so every date on the
 * site follows the same numbers: orders are fulfilled instantly, then free standard shipping
 * (YUN-Electro-Econo) takes 8-15 days, or paid Express ($7.99, YUN-Fast-Electro) takes 5-8
 * days. Change the numbers here and every date follows. The Christmas cutoff uses the
 * best-case Express time (owner's choice), landing on Christmas Eve.
 */
export const FULFILMENT = {
  processingBusinessDays: [0, 0],
  shippingDays: [8, 15],
  expressShippingDays: [5, 8],
};

export const EXPRESS_PRICE = "$7.99";

function addBusinessDays(date, days) {
  const d = new Date(date);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return d;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** The arrival window for an order placed on `from` (defaults to now). */
export function deliveryWindow(from = new Date(), express = false) {
  const [pMin, pMax] = FULFILMENT.processingBusinessDays;
  const [sMin, sMax] = express ? FULFILMENT.expressShippingDays : FULFILMENT.shippingDays;
  const earliest = addDays(addBusinessDays(from, pMin), sMin);
  const latest = addDays(addBusinessDays(from, pMax), sMax);
  return { earliest, latest, label: `${fmt(earliest)} – ${fmt(latest)}` };
}

/**
 * Whether an order placed now is expected before Christmas, and the last day to order
 * for that: the latest day whose best-case Express estimate still lands by December 24.
 */
export function christmasStatus(now = new Date()) {
  const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  const target = new Date(year, 11, 24, 23, 59);
  let cutoff = new Date(year, 11, 24);
  while (cutoff > now && deliveryWindow(cutoff, true).earliest > target) {
    cutoff = addDays(cutoff, -1);
  }
  const inTime = deliveryWindow(now, true).earliest <= target;
  const daysLeft = Math.max(0, Math.ceil((cutoff - now) / 86400000));
  return { inTime, cutoff, cutoffLabel: fmt(cutoff), daysLeft };
}
