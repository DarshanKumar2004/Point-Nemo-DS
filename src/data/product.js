import { PRICING } from "@/data/pricing";

/**
 * The store's single product: one catalog entry, five designs.
 * Every id and every price comes from the pricing config, so the cart receives
 * exactly the variant the page is showing. Nothing here claims a size, material,
 * battery or wattage — no spec sheet exists for it yet.
 */
const IMAGE_BASE =
  "https://base44.app/api/apps/6ae8d6a5f1b19ca22a249022/files/mp/public/6ae8d6a5f1b19ca22a249022/";

const photo = (file, alt) => ({ url: `${IMAGE_BASE}${file}`, alt });

const WALL = PRICING.wallDecor;

/** One design: its copy and photos, plus the live variant and prices from the config. */
const design = (designId, fields) => ({ id: designId, ...WALL.variants[designId], ...fields });

export const PRODUCT = {
  id: WALL.id,
  slug: "lighted-santa-and-reindeer-wall-decor",
  name: "Lighted Santa and Reindeer Wall Decor",
  shortName: "Lighted wall decor",
  eyebrow: "New for Christmas 2026",
  headline: "Christmas light, without the tree.",
  plain:
    "Backlit silhouette wall decor: flat cut shapes with a warm-white glow behind them. Hang a scene on an empty wall, switch it on, and the room is decorated.",
  guarantee: {
    heading: "30-day money-back guarantee.",
    body:
      "If it's not right for your wall, contact us within 30 days of delivery and we'll refund you.",
  },
  // The five designs the merchant sells, each its own variant, price and photos.
  designs: [
    design("full-scene", {
      name: "Full scene",
      note: "Complete set",
      images: [
        photo("e92a048b3_01-full-scene.jpg", "The full lit scene glowing on a wall above a sofa"),
        photo("b53875996_02-living-room.jpg", "The full scene above a sofa in a living room"),
        photo("5a4336fdd_03-sleigh-forest.jpg", "The scene on a wall, unlit beside lit"),
      ],
    }),
    design("reindeer", {
      name: "Reindeer",
      images: [
        photo("d6074820b_05-reindeer-flock.jpg", "Reindeer shapes glowing across a wall"),
        photo("e92a048b3_01-full-scene.jpg", "The full scene glowing on a wall above a sofa"),
      ],
    }),
    design("pine-trees", {
      name: "Pine trees",
      images: [
        photo("324678aaa_08-pine-trees.jpg", "Pine tree shapes glowing on a wall"),
        photo("5a4336fdd_03-sleigh-forest.jpg", "The scene on a wall, unlit beside lit"),
      ],
    }),
    design("snowflakes", {
      name: "Snowflakes",
      images: [
        photo("2d6e36490_09-snowflakes-tree.jpg", "Snowflakes glowing on a wall beside a tree"),
        photo("b53875996_02-living-room.jpg", "The scene above a sofa in a living room"),
      ],
    }),
    design("stockings", {
      name: "Stockings",
      images: [
        photo("1aedea96d_07-stockings.jpg", "Stocking shapes glowing on a wall"),
        photo("e92a048b3_01-full-scene.jpg", "The full scene glowing on a wall above a sofa"),
      ],
    }),
  ],
  defaultDesignId: "full-scene",
  heroImage: photo("e92a048b3_01-full-scene.jpg", "The lit wall decor glowing on a wall above a sofa"),
  trustLine: "Free shipping · 30-day money-back guarantee · Secure Checkout",
  dispatchNote: "Dispatched within 1-2 business days with tracking.",
  pieces: [
    "the lit silhouette design, as one connected set",
    "a warm-white glow behind every shape",
    "made for indoor walls — living room, hallway, bedroom",
  ],
  notIncluded: [
    {
      label: "Furniture and props",
      body: "The sofas, consoles, greenery and candles in the photos are styling only.",
    },
    { label: "No other decor", body: "Nothing else in the photos ships with it." },
  ],
  placementHeading: "Three ways to style it",
  // One photo per placement — the merchant's own scenes, each captioned plainly.
  styling: [
    {
      title: "Above a sofa",
      body: "Long and low, it fills the wall the sofa leaves empty.",
      image: photo("e92a048b3_01-full-scene.jpg", "The lit scene on the wall above a sofa"),
    },
    {
      title: "Over a console",
      body: "Hung above a hallway console it becomes a warm landing light.",
      image: photo("5a4336fdd_03-sleigh-forest.jpg", "The scene on a wall, shown unlit beside lit"),
    },
    {
      title: "On a small wall",
      body: "The shapes still read clearly on a narrower wall or a doorway.",
      image: photo("d6074820b_05-reindeer-flock.jpg", "Reindeer shapes spread across a wall"),
    },
  ],
  shipping: [
    {
      title: "Free shipping on every order",
      body: "Domestic and international, no minimum and no delivery charge at Secure Checkout.",
    },
    {
      title: "Dispatched within 1-2 business days with tracking.",
      body: "A tracking link is emailed as soon as your parcel is on its way.",
    },
    {
      title: "30-day money-back guarantee",
      body:
        "If it's not right for your wall, contact us within 30 days of delivery and we'll refund you.",
    },
    {
      title: "Secure Checkout",
      body: "Payment and delivery details are handled at Secure Checkout.",
    },
  ],
  christmasNote:
    "Order by 8 December for Christmas delivery in the US. Dispatched within 1-2 business days with tracking.",
  faqs: [
    {
      q: "What's included?",
      a: "The lit silhouette design only, as one connected set, with a warm-white light behind the shapes. The furniture and styling props in the photos do not ship with it.",
    },
    {
      q: "Will it arrive before Christmas?",
      a: "Orders are dispatched within 1-2 business days with tracking. Order by 8 December for Christmas delivery in the US.",
    },
    {
      q: "How does it hang?",
      a: "It hangs flat against the wall from one hook. There are no wires to route and no strands to untangle.",
    },
    {
      q: "Can it go in a bathroom or porch?",
      a: "It is made for indoor walls: a living room, hallway or bedroom. A bathroom or an uncovered porch is not the place for it.",
    },
    {
      q: "What if it arrives damaged?",
      a: "Send a message through the support page with your order number and a photo of the damage, and we'll arrange a replacement or a refund.",
    },
    {
      q: "What if I don't like it?",
      a: "Contact us within 30 days of delivery and we'll refund you under the 30-day money-back guarantee.",
    },
  ],
};
