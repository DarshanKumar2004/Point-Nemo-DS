/**
 * The one product this store sells. Every price, id, fact and answer on the site is read from here.
 *
 * Facts come from the supplier's sheet (TeemDrop SUHACHH00144, model S666) read on Dec 24, 2026.
 * Nothing here is a review, a rating, a customer count or a former price, because we have none yet.
 */
export const PREVIEW = import.meta.env.VITE_PREVIEW === "1";

export const TRIMMER = {
  name: "Cordless Split End Trimmer",
  // Must equal the Wix price. The cart always shows and charges the Wix price.
  price: "49.99",
  // The product TeemDrop imported, so orders reach the supplier. Hidden in Wix until launch.
  wixId: "0bd2ccfc-a1bb-41a9-b9da-308a37266825",
  // A colour is offered for sale only once its Wix variant id is filled in: without one, the
  // shopper's choice would never reach the order.
  colours: [
    { id: "black", name: "Black", swatch: "#29282B", variantId: "820e3195-8405-4965-8d3a-490aacda74ac", sku: "SUHACHH00144-A1" },
    { id: "red", name: "Red", swatch: "#D0141F", variantId: "7e325b60-e2f3-48f8-95e3-df11b4033573", sku: "SUHACHH00144-A0" },
    { id: "pink", name: "Pink", swatch: "#C99FAD", variantId: "2ffc41b7-402c-441d-ab04-53a60410c6eb", sku: "SUHACHH00144-A3" },
    { id: "white", name: "White", swatch: "#F1EFF2", variantId: "fdbdc0b7-7dc8-42fa-9e19-9d1037d95636", sku: "SUHACHH00144-A2" },
  ],
};

/**
 * Offers. Each one shows on the live site only after `approved` is true, and `approved` may only be
 * set once Wix charges the same amount: The Duo needs its automatic discount rule (see
 * docs/launch-checklist.md), The Full Ritual needs a Wix product for its extras, and the launch
 * price needs the later price to really start on that day.
 * The preview build shows them all, so they can be judged first.
 */
export const OFFERS = {
  // Struck-out figure = two trimmers bought one at a time. It is never an old price.
  duo: { approved: false, price: "84.99" },
  // Three or more trimmers, set in the cart: a percentage, so the price each never goes back up.
  more: { from: 3, percentOff: 15 },
  // The Full Ritual is trimmers at their set price plus this one extras product, so any two colors
  // work without a Wix variant for every pair. PROPOSAL: the price is open, no case is confirmed to
  // fit, and nobody has confirmed that it all ships in one parcel.
  ritual: {
    approved: false,
    trimmers: 2,
    extras: {
      id: "extras",
      name: "Scrunchie, clips and case",
      line: "Satin scrunchie, 4 sectioning clips and a zip case",
      price: "60.00",
      wixId: "",
      variantId: "",
    },
  },
  launch: { approved: false, laterPrice: "59.99", lastDay: "2027-01-31" },
};
const single = Number(TRIMMER.price);
const round = (n) => Math.round(n * 100) / 100;

/** What `n` trimmers cost together. The same sums as the Wix discount rules. */
const duoOn = PREVIEW || OFFERS.duo.approved;
export function trimmersPrice(n) {
  if (!duoOn || n < 2) return round(single * n);
  if (n === 2) return Number(OFFERS.duo.price);
  return n < OFFERS.more.from ? round(single * n) : round(single * n * (1 - OFFERS.more.percentOff / 100));
}

const { ritual } = OFFERS;
export const EXTRAS = PREVIEW || (ritual.approved && ritual.extras.wixId) ? { ...ritual.extras, price: Number(ritual.extras.price) } : null;

/** The sets on sale, smallest first. `apart` is the trimmers bought one at a time. */
export const SETS = [
  { id: "everyday", name: "The Everyday", trimmers: 1, line: "One trimmer and its USB cable" },
  duoOn && { id: "duo", name: "The Duo", trimmers: 2, line: "Two trimmers, one to keep and one to give" },
  EXTRAS && {
    id: "ritual",
    name: "The Full Ritual",
    trimmers: ritual.trimmers,
    extras: EXTRAS,
    line: `${ritual.trimmers === 1 ? "One trimmer" : "Two trimmers"}, a satin scrunchie, 4 clips and a zip case`,
    proposal: !ritual.approved,
  },
].filter(Boolean).map((s) => {
  const trimmers = trimmersPrice(s.trimmers);
  return { ...s, price: round(trimmers + (s.extras?.price ?? 0)), save: round(single * s.trimmers - trimmers), apart: round(single * s.trimmers) };
});
export const setById = (id) => SETS.find((s) => s.id === id);
export const PRODUCT_PATH = "/split-end-trimmer";

/**
 * Reviews from real buyers, and nothing else. While `count` is 0 the page shows the 30-day refund in
 * this spot instead: no stars, no empty boxes. Fill it only from reviews collected through Wix.
 * items: [{ name, stars, date, text }]
 */
export const REVIEWS = { count: 0, average: 0, items: [] };

/** The launch line, or null once the last day has passed. */
export function launchOffer(now = new Date()) {
  const { approved, laterPrice, lastDay } = OFFERS.launch;
  const [y, m, d] = lastDay.split("-").map(Number);
  if (!(PREVIEW || approved) || now > new Date(y, m - 1, d, 23, 59, 59)) return null;
  return { laterPrice, until: new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric" }) };
}

/**
 * Small extras offered with a tick under the button. An extra goes live only once it is approved and
 * has a Wix product our supplier ships.
 */
export const ADD_ONS = [
  // One parcel with the trimmer is not confirmed; the price still covers the clips shipping alone.
  { id: "clips", name: "4 sectioning clips", line: "Keep the rest of your hair out of the way", price: "9.99", wixId: "", variantId: "", photo: "", approved: false },
];
export const addOns = ADD_ONS.filter((a) => PREVIEW || (a.approved && a.wixId));

export const COLOURS = TRIMMER.colours.filter((c) => PREVIEW || c.variantId);
export const money = (n) => `$${Number(n).toFixed(2)}`;

// Transit times are the supplier's for US addresses; every order also takes 1 to 3 days to pack.
export const DELIVERY = {
  pack: "1 to 3 days",
  standard: { price: "Free", transit: "7 to 15 days", total: "8 to 18 days" },
  // Priced by country in Wix. No rate or number of days here until each country's is confirmed.
  faster: "Faster shipping costs extra, calculated at checkout for your country.",
};

/** Arrival window for an order placed today, standard shipping to a US address. */
export function arrival(now = new Date()) {
  const day = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${day(8)} to ${day(18)}`;
}

export const STEPS = [
  { title: "Open it and lay hair in", body: "Start with clean, dry, brushed hair. Lay a thin, flat section across the guide plate." },
  { title: "Close it and glide", body: "Switch it on and draw it slowly down to your ends. The plate bends the hair, so only the tips that stick out meet the blades." },
  { title: "Empty the chamber", body: "The clippings stay in the clear head. Tip them out and move to the next section." },
];

export const DOES = [
  "Snips the tips that stick out along the whole section, not just at the bottom",
  "Leaves the shape and length of your cut alone",
  "Keeps the clippings in its clear chamber, off your floor",
];
export const DOES_NOT = [
  "Glue a split back together. Nothing does; trimming is the only fix",
  "Replace a haircut when you want a new shape",
  "Work on wet hair. It isn't waterproof",
];

export const SPECS = [
  ["Blades", "Stainless steel"],
  ["Body", "ABS plastic, clear clippings chamber"],
  ["Power", "Built-in battery, charges by USB-C"],
  ["Battery life", "3 to 6 hours a charge, as rated by the maker"],
  ["In the box", "The trimmer and a USB charging cable"],
];

export const FAQS = [
  {
    q: "Will it make my hair shorter?",
    a: "Only by the tips it catches. It cuts what sticks out of the section, so your overall length and shape stay as they are.",
  },
  {
    q: "Does it work on curly or coily hair?",
    a: "Yes, with a little prep. Curls lift away from the plate as well as split ends do, so stretch or straighten each section first, keep it thin and go slowly. If it tugs, stop and brush the section through.",
  },
  {
    q: "How often should I use it?",
    a: "When you see new splits, not every day. Hair keeps wearing at the ends, so splits do come back.",
  },
  {
    q: "Can I use it on extensions or a wig?",
    a: "We haven't tested it on either, so we don't recommend it.",
  },
  {
    q: "When will it arrive?",
    a: `Orders take ${DELIVERY.pack} to pack. Free standard shipping then takes ${DELIVERY.standard.transit} to a US address, so plan on ${DELIVERY.standard.total} in all. ${DELIVERY.faster} You get a tracking link by email.`,
  },
  {
    q: "What if I don't like it?",
    a: "Message us within 30 days of delivery and we'll refund you. You don't need to post it back.",
  },
];
