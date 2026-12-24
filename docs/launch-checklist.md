# Trimmer launch checklist

Merging this branch to `main` replaces the live store. Do these in order, on the owner's go-ahead.

1. **Product.** Put the imported Wix product id, its color variant ids and the final price in `src/data/trimmer.js`. Make the listing visible. Retire the older hand-made trimmer listing.
2. **Bundles.** Create the automatic discount rules in Wix on the product id (quantity 2, quantity 3, then a percentage from 4 up), matching `OFFERS.bundles`. Test each in a real cart. Then set `bundles.approved` to `true`.
3. **Launch price.** Set `launch.approved` only if the price really goes up the day after `lastDay`. On that day change the Wix price and `TRIMMER.price` together.
4. **Add-ons.** Each needs its own Wix product that the supplier ships. Then `approved: true`.
5. **Printer.** Hide its listings (don't delete them) and switch off its discount rules.
6. **Checkout design.** Header `#F7D6D9` with the wordmark, form `#FFFFFF`, summary and tinted boxes `#FCEFF0`, dividers `#EBCDD1`, buttons `#2E0715`, place order `#A3082E`, corners 4, express buttons rectangular. Wix does not allow changing its fonts or layout.
7. **Contact form.** Set the `CONTACT_FORM_ENDPOINT` repository variable, or messages can't be sent.
8. Merge, then go through cart and checkout once on a phone.
