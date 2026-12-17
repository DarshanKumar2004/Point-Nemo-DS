/**
 * The words on the printer site, kept in one place.
 *
 * Written for the person who clicks a Facebook ad for this: mostly a mum (and plenty of
 * dads and grandparents) shopping for a 3-10 year old before Christmas. What she weighs:
 * will they actually play with it past Boxing Day, is it another screen, is it worth the
 * money, will it arrive in time, and what if it's not right. Every section answers one of
 * those. Nothing here is invented: no fake reviews, no fake countdowns, no fake "was" price.
 */
export const SITE = {
  // Demo video slot. Paste a video URL (MP4) here and it appears in "How it works" on both
  // pages; while it's empty, nothing shows. Best: a 15-30s phone clip of a child asking
  // for something and the sticker printing.
  video: {
    url: "https://media.base44.com/videos/public/6aef4d3a8178059aef2d61ac/9a905c1c9_printer-demo-v2.mp4",
    poster: "https://media.base44.com/images/public/6aef4d3a8178059aef2d61ac/e13f6ac5b_printer-boy-rabbit.webp",
  },
  hero: {
    eyebrow: "The Christmas gift they'll actually play with",
    headline: "They say it. It draws it. Out comes a sticker.",
    plain:
      "Your child presses one button and asks for anything, like \u201ca dinosaur eating pizza\u201d. Seconds later they're holding it as a sticker to colour in. No ink, no mess, and a break from the tablet.",
  },

  // Empathy, not shame: name the moments she already knows.
  pains: {
    eyebrow: "Sound familiar?",
    heading: "You want a gift that lasts longer than the wrapping paper.",
    items: [
      { title: "\u201cCan I have the iPad?\u201d", body: "For the tenth time today. You'd love something that holds their attention without a feed behind it." },
      { title: "Forgotten by New Year's", body: "Half of last year's toys were done in a week. This one makes something new every single time." },
      { title: "Craft-table chaos", body: "Glitter, paint and ink cartridges everywhere. This prints with heat, so there's nothing to spill." },
      { title: "\u201cWhat do you even buy them?\u201d", body: "They have everything. They don't have a printer that turns their ideas into stickers." },
    ],
  },

  why: {
    eyebrow: "Why parents pick it",
    heading: "Their imagination, in their hands.",
    items: [
      { title: "Every idea is new", body: "A unicorn astronaut, their dog as a pirate, a cake with legs. If they can say it, it can print it." },
      { title: "Hands-on, off the tablet", body: "The screen only previews the picture. The fun is peeling, sticking and colouring it in." },
      { title: "No ink, ever", body: "Thermal printing uses heat, not ink. No cartridges to buy and nothing to dry out." },
      { title: "Goes anywhere", body: "A rechargeable battery means restaurants, car trips and grandma's house, not just the desk." },
      { title: "Builds words and stories", body: "Kids learn to describe what they want and make up stories around what prints." },
      { title: "Ready on Christmas morning", body: "Three paper rolls and colour pens come in the box. Nothing else to buy." },
    ],
  },

  // Reference price shown struck through: the list price of the best-known AI sticker printer
  // (Stickerbox, $99.99), labelled as a comparison, not as our own former price.
  compare: { price: "99.99", label: "Similar AI sticker printers" },

  anchor: {
    heading: "The viral AI sticker printer, for a lot less.",
    body:
      "AI sticker printers like this have been all over TikTok. Ours comes with three paper rolls and colour pens in the box, and free shipping.",
  },

  giftTip: "Tip: charge it before you wrap it, so it's ready the second the paper comes off.",

  guarantee: {
    heading: "Love it, or your money back.",
    body:
      "If it isn't right, message us within 30 days of delivery and we'll refund you. You don't need to post anything back.",
  },

  finalCta: {
    heading: "Make this the gift they talk about.",
    body: "Free shipping, a 30-day money-back guarantee, and Secure Checkout.",
  },
};
