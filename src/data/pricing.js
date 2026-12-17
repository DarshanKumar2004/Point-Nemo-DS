/**
 * The one place a price lives.
 *
 * Every screen reads its numbers from here — the home tiles, both product pages,
 * the buy panel, the design picker, the phone bar, structured data and the cart
 * hand-off — so a price change is a single edit. Percentages are never stored:
 * each badge is worked out from these two numbers as it renders, and disappears
 * when a compare-at price is missing or is not actually higher.
 */
export const PRICING = {
  // Lighted Santa and Reindeer Wall Decor — one catalog entry, five variants.
  wallDecor: {
    id: "ec7ddc64-5ac0-4953-8bde-1709f292ebdf",
    sku: "SUHODWD00054",
    variants: {
      "full-scene": {
        sku: "SUHODWD00054-A6",
        variantId: "5462ac21-f6b3-4883-afa9-866115e547e3",
        price: "42.99",
        compareAtPrice: "85.99",
      },
      reindeer: {
        sku: "SUHODWD00054-A5",
        variantId: "fb07eb47-477b-4ceb-8448-342579b98197",
        price: "29.99",
        compareAtPrice: "59.99",
      },
      "pine-trees": {
        sku: "SUHODWD00054-A1",
        variantId: "1b758301-318d-4605-9952-ee5af1e8c514",
        price: "39.99",
        compareAtPrice: "59.99",
      },
      snowflakes: {
        sku: "SUHODWD00054-A0",
        variantId: "0d45a8a6-b10c-439a-9a1a-8087bbb2a12a",
        price: "35.99",
        compareAtPrice: "79.99",
      },
      stockings: {
        sku: "SUHODWD00054-A3",
        variantId: "60fa4c2a-43ad-4f70-8e64-ac8effd198dc",
        price: "39.99",
        compareAtPrice: "75.99",
      },
    },
  },
  // Christmas Bow Ribbon Door Hanging Decorations — one variant.
  ribbonBows: {
    id: "87987626-b1ab-431e-aad7-452c3d41b06d",
    sku: "SUFATRS00003",
    variants: {
      "ribbon-bow": {
        sku: "SUFATRS00003-A0",
        variantId: "21c5a80a-b8f3-4834-b569-e78fc2539dec",
        price: "29.99",
        compareAtPrice: "51.98",
      },
    },
  },
};

/** A price as whole cents, or null when it cannot be read as a positive number. */
function cents(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) : null;
}

/**
 * round((1 − price / compareAt) × 100), or null when there is no honest badge to
 * show: either number unreadable, or a compare-at that is not higher than the price.
 */
export function discountPercent(price, compareAtPrice) {
  const now = cents(price);
  const was = cents(compareAtPrice);
  if (now === null || was === null || was <= now) return null;
  const percent = Math.round((1 - now / was) * 100);
  return percent > 0 ? percent : null;
}

/** True only when a struck-through "was" price is genuinely higher. */
export function isDiscounted(price, compareAtPrice) {
  return discountPercent(price, compareAtPrice) !== null;
}

/** The badge text, computed now — never written by hand anywhere. */
export function discountBadge(price, compareAtPrice) {
  const percent = discountPercent(price, compareAtPrice);
  return percent === null ? null : `${percent}% off`;
}

/** A money value as it is shown on the site, or null when it cannot be read. */
export function formatPrice(value) {
  const amount = cents(value);
  return amount === null ? null : `$${(amount / 100).toFixed(2)}`;
}
