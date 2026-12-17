import { PRODUCT } from "@/data/product";
import { STICKER } from "@/data/stickerPrinter";

/**
 * The design behind a Wix cart line. Every design is its own Wix variant, and Wix hands back the
 * same product image for all of them, so the line's variantId is the only reliable way to show the
 * shopper what they actually picked. Returns null when the line isn't one of the designs (then the
 * line falls back to the image Wix itself returned).
 */
export function designForLine(item) {
  const variantId = item?.source?.catalogReference?.options?.variantId;
  if (!variantId) return null;
  // Printer colours: Wix names these "Model: D5 Red" etc. and returns one photo for all of them; show
  // the product page's own colour name and that colour's photo instead.
  const colour = STICKER.variants.find((v) => v.variantId === variantId);
  if (colour) {
    return {
      label: "Colour",
      name: colour.name,
      images: [{ url: colour.image, alt: `The ${colour.name.toLowerCase()} AI Voice Sticker Printer` }],
    };
  }
  return PRODUCT.designs.find((design) => design.variantId === variantId) || null;
}
