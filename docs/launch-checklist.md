# Trimmer launch checklist

Merging this branch to `main` replaces the live store. Do these in order, on the owner's go-ahead.

1. **Product.** `src/data/trimmer.js` already points at the imported listing and its four colors. Confirm the price, then make the listing visible: Wix refuses to add a hidden product to a cart, so the real trimmer can only be tested in checkout from this point.
2. **Color name.** The import calls the color option "Size", and checkout shows that word. Rename it to "Color" in Wix, then check that the supplier link and the variant ids still match.
3. **Bundles.** Create the automatic discount rules in Wix on the product id (quantity 2, quantity 3, then 20% off from 4 up), matching `OFFERS.bundles`. Test each in a real cart. Then set `bundles.approved` to `true`.
4. **Launch price.** Set `launch.approved` only if the price really goes up the day after `lastDay`. On that day change the Wix price, `TRIMMER.price`, `index.html` and the bundle prices together.
5. **Add-ons and the kit.** Each needs its own Wix product that the supplier ships, and an answer on whether it travels in the trimmer's parcel. Then `approved: true`.
6. **Printer.** Hide its listings (don't delete them) and switch off its discount rules.
7. **Checkout design.** Header `#F7D6D9` with the wordmark, form `#FFFFFF`, summary and tinted boxes `#FCEFF0`, dividers `#EBCDD1`, buttons `#2E0715`, place order `#A3082E`, corners 4, express buttons rectangular. Wix does not allow changing its fonts or layout.
8. **Contact form (blocks the launch).** Messages go to "My Form" in Wix Forms (`src/rest/wix-support.js`). Send one test message, check that it shows in the Wix dashboard and that the owner gets an alert, then delete the test. Refunds and order questions all depend on this form.
9. **Go live.** Merge, then go through cart and checkout once on a phone.
