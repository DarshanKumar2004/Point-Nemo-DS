import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { trackAddToCart } from "@/lib/pixel";
import { STICKER } from "@/data/stickerPrinter";

/**
 * Shared buy state for the printer: the bundle (1x / 2x / 3x), a colour per printer, the
 * refill-roll add-on, and the add-to-cart call. Bundle and add-on prices are applied at Wix
 * checkout by automatic discount rules, so `total` is what the cart will charge.
 */
export default function usePrinterBuy() {
  const { addToCart, loading: cartLoading } = useCart();
  const [qty, setQty] = useState(1);
  const [colours, setColours] = useState([STICKER.variants[0], STICKER.variants[1], STICKER.variants[3]]);
  const [withRolls, setWithRolls] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const busy = adding || cartLoading;

  const bundle = STICKER.bundles.find((b) => b.qty === qty) ?? STICKER.bundles[0];
  const total = Number(bundle.price) + (withRolls ? Number(STICKER.rolls.addonPrice) : 0);
  const colour = colours[0];

  const setColourAt = (slot, v) => setColours((cs) => cs.map((c, i) => (i === slot ? v : c)));
  const setColour = (v) => setColourAt(0, v);

  const add = async () => {
    if (busy) return;
    setAdding(true);
    try {
      // One cart line per chosen colour.
      const counts = new Map();
      colours.slice(0, qty).forEach((v) => counts.set(v.variantId, (counts.get(v.variantId) || 0) + 1));
      for (const [variantId, n] of counts) {
        if ((await addToCart(STICKER.wixId, variantId, n)) === null) return;
      }
      if (withRolls && (await addToCart(STICKER.rolls.wixId, undefined, 1)) === null) return;
      trackAddToCart(qty + (withRolls ? 1 : 0), total);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  return {
    qty, setQty, bundle, total,
    colours, setColourAt, colour, setColour,
    withRolls, setWithRolls,
    busy, added, add,
  };
}
