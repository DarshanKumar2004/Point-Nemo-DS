# Trimmer launch checklist

Merging this branch to `main` replaces the live store. Do these in order, on the owner's go-ahead.

1. **Product.** `src/data/trimmer.js` already points at the imported listing and its four colors. Confirm the price, then make the listing visible: Wix refuses to add a hidden product to a cart, so the real trimmer can only be tested in checkout from this point.
2. **Color name.** The import calls the color option "Size", and checkout shows that word. Rename it to "Color" in Wix, then check that the supplier link and the variant ids still match.
3. **The Duo.** Create the automatic discount rules in Wix on the product id: exactly 2 trimmers for $84.99, and 15% off from 3 up, matching `trimmersPrice` in `src/data/trimmer.js`. Test both in a real cart. Then set `OFFERS.duo.approved` to `true`.
4. **Launch price.** Set `launch.approved` only if the price really goes up the day after `lastDay`. On that day change the Wix price, `TRIMMER.price`, `scripts/prerender-routes.mjs`, `index.html` and The Duo's price together.
5. **The Full Ritual and the clips.** The Full Ritual is two trimmers plus one extras product (scrunchie, clips and case), so it needs that product in Wix, a case measured to fit, an answer on one parcel, and a settled price. Fill in `OFFERS.ritual.extras` and set `ritual.approved`. The clips on their own need the same. Until then neither shows on the live site.
6. **Faster shipping.** Set its rate in Wix for each country (US, Canada, UK, Australia, New Zealand), then check the amount checkout shows for one address in each. The site says only that it costs extra and is calculated at checkout, so add rates or days to `DELIVERY` and `src/data/policies.js` once they are confirmed.
7. **Printer.** Hide its listings (don't delete them) and switch off its discount rules.
8. **Checkout design.** Header `#F7D6D9` with the wordmark, form `#FFFFFF`, summary and tinted boxes `#FCEFF0`, dividers `#EBCDD1`, buttons `#2E0715`, place order `#A3082E`, corners 4, express buttons rectangular. Wix does not allow changing its fonts or layout.
9. **Contact form.** Done on December 24: a test message reached the Wix dashboard and the owner's email. Check it once more after the merge, since refunds and order questions depend on it.
10. **Reviews.** Turn on Wix Reviews so buyers are asked by email after delivery. Only reviews that came from real orders go into `REVIEWS` in `src/data/trimmer.js`. The product page shows the 30-day refund in that spot until there is at least one.
11. **Go live.** Merge, then go through home page, product page, cart and checkout once on a phone.
