const WIX_MEDIA = "https://static.wixstatic.com/media/abe5f2_";
// Enhanced lifestyle photos (Nov 2026), hosted in the Base44 media library.
const B44 = "https://media.base44.com/images/public/6aef4d3a8178059aef2d61ac/";
const PHOTO = {
  boyRabbit: `${B44}e13f6ac5b_printer-boy-rabbit.webp`,
  inTheBox: `${B44}a4a921905_printer-in-the-box.webp`,
  inHand: `${B44}987dc53e6_printer-in-hand.webp`,
  sixStyles: `${B44}b79096e18_printer-six-styles.webp`,
  mintPanda: `${B44}0dcdb9ec9_printer-mint-panda.webp`,
  girlLion: `${B44}8508bce29_printer-girl-lion.webp`,
  fourColours: `${B44}3b797f22d_printer-four-colours.webp`,
  dimensions: `${B44}b11e1889e_printer-dimensions.webp`,
  speakToCreate: `${B44}84e4ee1ee_printer-speak-to-create.webp`,
  // printer-voice-red.webp (the "Voice Interaction. Smart Imaging." infographic): do not use
  // anywhere on the site (owner's decision, Nov 2026).
};

/**
 * The AI Voice Sticker Printer (model D5), described only with facts the store can stand behind.
 *
 * Buying goes through the site's own cart: wixId and the colour variants below are the
 * Wix product that TeemDrop fulfils, so every order reaches the supplier. Reviews stay
 * keyed by `id`, which is this page's own key, not the Wix product id.
 */
export const STICKER = {
  id: "ai-voice-sticker-printer",
  name: "AI Voice Sticker Printer for Kids",
  price: "69.99",
  // Bundle prices are enforced at Wix checkout by automatic discount rules
  // ("2x AI Sticker Printer for $119.99", "3x AI Sticker Printer for $164.99").
  // Every strike-through is a real reference: N printers at the single price.
  bundles: [
    // Names say who the bundle is for (not "1x/2x/3x"); tags are factual, not "most popular".
    { qty: 1, price: "69.99", name: "Just One", sub: "1 printer" },
    { qty: 2, price: "119.99", name: "Sibling Pack", sub: "2 printers · one each, no sharing fights", tag: "Gift for two" },
    { qty: 3, price: "164.99", name: "Family Pack", sub: "3 printers · lowest price per printer", tag: "Best value" },
  ],
  // Refill 10-pack (TeemDrop SU00356975, "10 rolls of self-adhesive paper", 57x25mm).
  // Costs $10.99 delivered. $29.99 on its own; the "10-pack sticker rolls $10 off with a
  // printer" rule makes it $19.99 when a printer is in the cart.
  rolls: {
    wixId: "5009d11c-b96d-4625-b392-c341329a5b2f",
    name: "10x Sticker Paper Rolls",
    price: "29.99",
    addonPrice: "19.99",
    // Sized by Wix's image service: it only ever shows as a small thumbnail (4 KB instead of 47 KB).
    image: "https://static.wixstatic.com/media/abe5f2_280a63805e094cb085ddb52e7b6a05ee~mv2.jpeg/v1/fill/w_160,h_160,al_c,q_80,enc_auto/sticker-refill-rolls.jpeg",
  },
  // The 3 rolls in the box, valued pro rata at the refill price (3/10 of $29.99).
  inBoxRollsValue: "9.00",
  wixId: "bc90a66a-3250-459b-ac55-e60cb3752e6a",
  variants: [
    { name: "Cherry", swatch: "#C8322B", variantId: "d2a70b16-685b-4484-a5a2-6268ead0faa8", image: PHOTO.inTheBox },
    // Snow and Sky use the 5th and 3rd product-page photos (owner's pick, Nov 2026).
    { name: "Snow", swatch: "#F4F1EA", variantId: "e38ba0c6-8b51-4d55-a513-82ef246abdc4", image: PHOTO.speakToCreate },
    { name: "Mint", swatch: "#A9C98B", variantId: "568af661-2f7b-4c48-a51e-7802493f153e", image: PHOTO.mintPanda },
    { name: "Sky", swatch: "#A8C6DE", variantId: "1cf5d1e5-a679-4dca-b9dd-e0179a66e0ba", image: PHOTO.sixStyles },
  ],

  eyebrow: "New — AI Voice Sticker Printer",
  headline: "Say it out loud. A sticker comes out.",
  plain:
    "A child presses the button and says what they want. The AI turns that sentence into a picture, the built-in screen shows it, and the printer prints it as a sticker in seconds — with no ink and no toner, ever.",

  // The real product photos of the D5, from the Wix product TeemDrop listed.
  images: [
    {
      url: `${WIX_MEDIA}59308b0aa7eb40ba88ba3debcb8d4c5d~mv2.jpg`,
      alt: "A girl colouring a lion sticker next to the blue AI Voice Sticker Printer",
    },
    {
      url: PHOTO.boyRabbit,
      alt: "A boy watching the printer print a rabbit he asked for",
    },
    {
      url: `${WIX_MEDIA}89f620743ae840e992d6d76d074c9e0a~mv2.jpg`,
      alt: "Press to speak, AI drawing, print and colour: the printer's screen showing a cat",
    },
    {
      url: PHOTO.sixStyles,
      alt: "The printer with stickers of one kitten in six different art styles",
    },
    {
      url: PHOTO.mintPanda,
      alt: "A girl peeling a panda sticker printed by the mint printer",
    },
    {
      url: PHOTO.girlLion,
      alt: "A girl colouring a printed lion at the table",
    },
    {
      url: PHOTO.inHand,
      alt: "The printer held in one hand, showing how small it is",
    },
    {
      url: PHOTO.inTheBox,
      alt: "Everything in the box: printer, paper rolls, colour pens, USB cable and manual",
    },
    {
      url: PHOTO.speakToCreate,
      alt: "Speak to create: a hand holding the printer with pictures it generated from voice prompts",
    },
    {
      url: PHOTO.fourColours,
      alt: "The printer in all four colours: sky, snow, cherry and mint",
    },
    {
      url: PHOTO.dimensions,
      alt: "Printer size: 80.5 mm wide, 71 mm deep, 80.2 mm tall",
    },
  ],
  heroImage: {
    url: PHOTO.boyRabbit,
    alt: "A boy watching the printer print a rabbit he asked for",
  },
  colourImage: {
    url: PHOTO.inTheBox,
    alt: "Everything in the box: printer, paper rolls, colour pens, USB cable and manual",
  },

  trustLine: ["Free shipping", "Refunds only", "Delivery in as quick as 8 days"],

  pains: [
    {
      title: "Nothing to hold",
      body: "A picture on a tablet disappears the moment the screen locks.",
    },
    {
      title: "Ink that runs out",
      body: "Cartridge printers want ink and toner, always at the wrong moment.",
    },
    {
      title: "A laptop in the middle",
      body: "Most printers expect to be plugged into a computer to work at all.",
    },
    {
      title: "Waiting for the fun part",
      body: "A slow print loses a small child long before it finishes.",
    },
    {
      title: "Loose sheets in a drawer",
      body: "Paper gets put away. A sticker goes on the water bottle and stays there.",
    },
    {
      title: "Notes you scroll past",
      body: "Study notes and to-do lists live on a phone and get lost inside it.",
    },
  ],

  benefits: [
    {
      title: "Talk, don't type",
      body: "A spoken request is the whole input. The AI turns it into a picture, so no drawing or design skill is needed at any point.",
    },
    {
      title: "No ink, no toner",
      body: "Inkless thermal printing does the work. No cartridges to buy and nothing that dries out between uses — the only thing it ever needs is more paper.",
    },
    {
      title: "Wi-Fi, Bluetooth, battery",
      body: "It pairs with the companion app over Wi-Fi or Bluetooth and runs on a built-in 1300mAh rechargeable battery, so it works away from a cable.",
    },
  ],

  steps: [
    {
      title: "Connect it",
      body: "Charge the built-in battery, open the companion app and pair the printer over Wi-Fi or Bluetooth.",
    },
    {
      title: "Say the request",
      body: "Press the button and speak. The AI turns the sentence into a picture and the screen shows what will print.",
    },
    {
      title: "Print and peel",
      body: "Stickers and photos come out in seconds. Peel one off and it goes straight onto something.",
    },
  ],

  stages: [
    { label: "The ask", body: "A child says what they want, in their own words." },
    { label: "The picture", body: "The AI draws it — nothing to trace, colour or design." },
    {
      label: "The preview",
      body: "The built-in screen shows the image before any paper moves.",
    },
    { label: "The print", body: "Inkless thermal printing lays it down in seconds." },
  ],

  inTheBox: [
    "AI voice sticker printer",
    "3 rolls of thermal paper",
    "Colour pens",
    "USB charging cable",
    "Built-in preview screen",
    "1300mAh rechargeable battery",
  ],

  colours: ["Cherry", "Snow", "Mint", "Sky"],

  faqs: [
    {
      q: "What ages is it for?",
      a: "It's recommended for ages 3 and up. A grown-up sets up the app once; after that, a child only needs to press the button and talk.",
    },
    {
      q: "Will it arrive before Christmas?",
      a: "Choose Express ($7.99) at checkout for delivery in as quick as 5 days. The order-by date shown on this page is based on best-case Express times, so order by then with Express for the best chance of Christmas delivery. Free standard shipping delivers in as quick as 8 days.",
    },
    {
      q: "Do I need to buy paper refills?",
      a: "Not to start: three rolls and colour pens come in the box. When you need more, our 10-pack of 57mm sticker refill rolls is discounted when you add it with a printer.",
    },
    {
      q: "Does it need ink or toner?",
      a: "No. It prints with inkless thermal printing, so there is no ink and no toner at any point. The only refill it ever needs is paper.",
    },
    {
      q: "Does it need Wi-Fi or a phone?",
      a: "You set it up once with the companion app and pair it over Wi-Fi or Bluetooth; the AI drawing needs an internet connection. A built-in rechargeable battery means it doesn't have to sit next to a cable or a computer.",
    },
    {
      q: "What can it print?",
      a: "Black-and-white stickers and pictures to colour in. The AI turns a spoken request into a picture, and the screen shows it before it prints. Three paper rolls and colour pens come in the box.",
    },
    {
      q: "How long does shipping take?",
      a: "Free standard shipping is tracked and delivers in as quick as 8 days. Need it sooner? Choose Express ($7.99) at checkout for delivery in as quick as 5 days. You'll get a tracking link by email.",
    },
    {
      q: "What if it isn't right?",
      a: "Message us within 30 days of delivery and we'll refund you. You don't need to post it back.",
    },
  ],
};
