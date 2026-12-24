import caseBeige from "@/assets/addons/case.webp";
import clipsBeige from "@/assets/addons/clips-beige.webp";
import clipsBlack from "@/assets/addons/clips-black.webp";
import clipsPink from "@/assets/addons/clips-pink.webp";
import clipsRose from "@/assets/addons/clips-rose.webp";
import clipsSilver from "@/assets/addons/clips-silver.webp";
import scrunchieBlack from "@/assets/addons/scrunchie-black.webp";
import scrunchieChampagne from "@/assets/addons/scrunchie-champagne.webp";
import scrunchiePink from "@/assets/addons/scrunchie-pink.webp";
import scrunchieWhite from "@/assets/addons/scrunchie-white.webp";
import scrunchieWine from "@/assets/addons/scrunchie-wine.webp";

/**
 * The one product this store sells. Every price, id, fact and answer on the site is read from here.
 *
 * Facts come from the supplier's sheet (TeemDrop SUHACHH00144, model S666) read on Dec 24, 2026.
 * Nothing here is a review, a rating, a customer count or a former price, because we have none yet.
 */
export const PREVIEW = import.meta.env.VITE_PREVIEW === "1";

/**
 * EVERY PRICE, IN DOLLARS. Change them here and nowhere else in the code.
 *
 * Nothing changes a price by itself: no date, no countdown. When the launch price ends, set
 * `trimmer` to the regular price, in Wix and here in the same sitting. The words "launch price" and
 * the struck-out figure then go away on their own. Wix always decides what a shopper is charged.
 */
export const PRICES = {
  trimmer: "54.99", // The Everyday, today. Must equal the price in Wix.
  trimmerRegular: "69.99", // what The Everyday goes up to
  twoTrimmers: "87.00", // two together, inside The Duo and The Full Ritual
  clips: "12.99",
  case: "35.99",
  caseInSet: "30.01", // with two trimmers in the cart, which brings The Full Ritual to 139.99
  scrunchie: "9.99",
};

export const TRIMMER = {
  name: "Cordless Split End Trimmer",
  price: PRICES.trimmer,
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
 * The add-ons. None is ever sold without a trimmer: they have no page or button of their own, and
 * the cart lets go of them with the last trimmer. Beside one trimmer each really costs `price`, which
 * is what makes a set's struck-out figure honest. A piece goes live only once it is approved and has a Wix
 * product our supplier ships; a color only once it has its own Wix variant. `match` is the color
 * picked for the shopper from their first trimmer, until they choose another.
 *
 * Photos, names and facts are the supplier's own, read on Dec 24, 2026; each color's photo is of that
 * color. The four clips in a picture are one photo repeated, because the clips are sold one by one.
 */
const clips = {
  id: "clips", name: "4 sectioning clips", short: "Clips", line: "9 cm duckbill clips, plated metal", price: PRICES.clips, wixId: "", approved: false,
  title: "Four sectioning clips",
  why: "Clip the rest of your hair out of the way and trim one flat section at a time.",
  facts: ["Four duckbill clips in one color", "9 cm (3.5 in) long, with a slim tip for picking up a section", "Metal with a plated finish"],
  colours: [
    { id: "black", name: "Black", swatch: "#29282B", variantId: "", photo: clipsBlack },
    { id: "silver", name: "Silver white", swatch: "#D9D9D6", variantId: "", photo: clipsSilver },
    { id: "beige", name: "Beige", swatch: "#E6E4D6", variantId: "", photo: clipsBeige },
    { id: "pink", name: "Pink", swatch: "#F5C1C8", variantId: "", photo: clipsPink },
    { id: "rose", name: "Rose", swatch: "#E0466D", variantId: "", photo: clipsRose },
  ],
  match: { black: "black", red: "rose", pink: "pink", white: "silver" },
};
const travelCase = {
  id: "case", name: "Zip travel case", short: "Case", line: "Two zip layers, in beige", price: PRICES.case, inSet: PRICES.caseInSet, wixId: "6c122fce-648c-48dc-8af3-5e97b4afe2bb", approved: false, colours: [],
  title: "Zip travel case", photo: caseBeige,
  why: "One place for the set, on the shelf or in a suitcase.",
  facts: ["Two layers, each with its own zipper", "About 34 cm (13.4 in) long, with a handle on top", "Beige faux leather that wipes clean"],
};
const scrunchie = {
  id: "scrunchie", name: "Satin scrunchie", short: "Scrunchie", line: "Full and soft, in five colors", price: PRICES.scrunchie, wixId: "16790ad2-e535-4940-9e4e-194adffe1717", approved: false,
  title: "Satin scrunchie",
  why: "Ties your hair up loosely once you've finished.",
  facts: ["One full, oversized scrunchie", "Satin fabric with a soft shine", "Made by hand"],
  colours: [
    { id: "black", name: "Black", swatch: "#1B1D24", variantId: "58b7e257-14a0-4c9e-83db-3e76ab7801c3", photo: scrunchieBlack },
    { id: "wine", name: "Wine red", swatch: "#7A1629", variantId: "f3fb0a64-6a7c-4f3d-848c-418b14f39f2b", photo: scrunchieWine },
    { id: "pink", name: "Pink", swatch: "#E0B0B4", variantId: "88a5783b-c210-404d-be41-2e6bc3ff2966", photo: scrunchiePink },
    { id: "champagne", name: "Champagne", swatch: "#D3BF9C", variantId: "bf54c3ca-1e16-4dee-9872-b5643c96ce4e", photo: scrunchieChampagne },
    { id: "white", name: "White", swatch: "#F1F0EE", variantId: "e2ad62c3-497e-4dbc-9bce-3967eb84bcc0", photo: scrunchieWhite },
  ],
  match: { black: "black", red: "wine", pink: "pink", white: "white" },
};
const ready = (p) => PREVIEW || (p.approved && Boolean(p.wixId) && (!p.colours.length || p.colours.some((c) => c.variantId)));
export const PIECES = [clips, travelCase, scrunchie].map((p) => ({ ...p, colours: p.colours.filter((c) => PREVIEW || c.variantId) }));
export const pieceById = (id) => PIECES.find((p) => p.id === id);
export const addOns = PIECES.filter(ready);

/** The photo of a piece in a color. */
export const photoOf = (p, colour) => p.photo ?? (p.colours.find((c) => c.id === colour) ?? p.colours[0])?.photo;

/** How a product and a color are named in the cart. The preview has no Wix ids for the pieces yet. */
export const cartId = (p) => p.wixId || p.id;
export const cartVariant = (c) => c?.variantId || (PREVIEW ? c?.id : undefined);
/** The color that goes with a trimmer color, or the first one there is. */
export const matching = (p, trimmerColour) => (p.colours.find((c) => c.id === p.match?.[trimmerColour]) ?? p.colours[0])?.id;

/**
 * Offers. Each one shows on the live site only after `approved` is true, and `approved` may only be
 * set once Wix charges the same amount (see docs/launch-checklist.md). `launch` puts the regular
 * price beside today's, so approve it only if the price really will go up to it. The preview build
 * shows them all, so they can be judged first.
 *
 * With two trimmers in the cart, the trimmers and the case are discounted and nothing else is. No
 * two Wix rules touch the same item, so a set comes to the same total in the cart and at checkout:
 *   The Duo          87.00 + 12.99                =  99.99
 *   The Full Ritual  87.00 + 12.99 + 30.01 + 9.99 = 139.99
 */
export const OFFERS = {
  pair: { approved: false, price: PRICES.twoTrimmers },
  // Three or more trimmers, set in the cart: a percentage, so the price each never goes back up.
  // At the regular price of 69.99 this has to be 38.
  more: { from: 3, percentOff: 22 },
  launch: { approved: false, regular: PRICES.trimmerRegular },
};
const single = Number(TRIMMER.price);
const round = (n) => Math.round(n * 100) / 100;
const pairOn = PREVIEW || OFFERS.pair.approved;

/** What `n` trimmers cost together. The same sums as the Wix discount rules. */
export function trimmersPrice(n) {
  if (!pairOn || n < 2) return round(single * n);
  if (n === 2) return Number(OFFERS.pair.price);
  return round(single * n * (1 - OFFERS.more.percentOff / 100));
}

/** What one of a piece costs beside `n` trimmers. */
export const piecePrice = (p, n) => Number(pairOn && n > 1 && p.inSet ? p.inSet : p.price);

/** True while today's price is a launch price, below the regular one. */
export const LAUNCH = (PREVIEW || OFFERS.launch.approved) && single < Number(OFFERS.launch.regular);
/** The trimmer's regular price. */
export const REGULAR = LAUNCH ? Number(OFFERS.launch.regular) : single;
/** What every struck-out price compares with, in words. It always sits beside the price. */
export const COMPARED = "trimmers and add-ons at regular prices";

/**
 * The sets on sale, smallest first. `items` are the pieces that go in the cart beside the trimmers.
 * `apart` is every piece bought alone at its regular price, and `off` how far below that the set is,
 * rounded down so it never promises more than it saves.
 */
export const SETS = [
  { id: "everyday", name: "The Everyday", trimmers: 1, items: [], line: "1 trimmer and its USB cable" },
  { id: "duo", name: "The Duo", trimmers: 2, items: ["clips"], line: "2 trimmers and 4 sectioning clips" },
  { id: "ritual", name: "The Full Ritual", trimmers: 2, items: ["clips", "case", "scrunchie"], line: "2 trimmers, 4 clips, zip case and scrunchie" },
].map((s) => {
  const items = s.items.map((id) => addOns.find((p) => p.id === id));
  if (s.trimmers > 1 && (!pairOn || items.includes(undefined))) return null;
  const price = round(trimmersPrice(s.trimmers) + items.reduce((n, p) => n + piecePrice(p, s.trimmers), 0));
  const apart = round(REGULAR * s.trimmers + items.reduce((n, p) => n + Number(p.price), 0));
  return { ...s, items, price, apart, off: Math.floor((1 - price / apart) * 100) };
}).filter(Boolean);
export const setById = (id) => SETS.find((s) => s.id === id);
export const PRODUCT_PATH = "/split-end-trimmer";

/**
 * Reviews from real buyers, and nothing else. While `count` is 0 the page shows the 30-day refund in
 * this spot instead: no stars, no empty boxes. Fill it only from reviews collected through Wix.
 * items: [{ name, stars, date, text }]
 */
export const REVIEWS = { count: 0, average: 0, items: [] };

export const COLOURS = TRIMMER.colours.filter((c) => PREVIEW || c.variantId);
/** The product and color behind a cart line, or undefined for anything else in the cart. */
export const pieceByCartId = (id) => (id === TRIMMER.wixId ? TRIMMER : PIECES.find((p) => cartId(p) === id));
export const colourByVariant = (p, variant) => (variant ? p?.colours.find((c) => cartVariant(c) === variant) : undefined);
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
  ["Body", "Glossy finish, clear clippings chamber"],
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
