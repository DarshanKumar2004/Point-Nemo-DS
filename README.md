# Point Nemo storefront

The pointnemo.store storefront, moved off Base44. It's a static React + Vite site for GitHub Pages.
Wix still runs the catalog, cart, checkout (checkout.pointnemo.store) and payments through the
Wix headless REST API (`src/rest/`).

## Pages
- `/`: home, with the glide demo, how to use it, and the three sets.
- `/split-end-trimmer`: the product page, with the pictures (`src/data/gallery.js`), sets, colors, facts and questions. `?set=duo` opens it on that set.
- `/about`, `/contact`, `/policies/:policy`, `/thank-you`.
- Old addresses (`/ai-voice-sticker-printer`, `/product/*`) open the front page, and `/shop` opens the product page.

Everything about the product (price, Wix id, colors, delivery times, answers) is in `src/data/trimmer.js`.
The sets, the launch price, add-ons and reviews are there too, and each offer has an `approved` flag that stays off
until Wix charges the same amount. See `docs/launch-checklist.md`.

## Develop
```
npm install
npm run dev
npm run build:preview   # one file, dist-preview/preview.html, with a stand-in cart and no tracking
npm run build   # also writes dist/404.html so deep links work on GitHub Pages
```

## Deploy
`.github/workflows/deploy-pages.yml` builds and deploys on every push to `main`.
One-time setup in the repo: Settings > Pages > Source: **GitHub Actions**.
The build reads the sub-path from GitHub Pages, so it works on `https://<user>.github.io/<repo>/`
now and on a custom domain later without code changes.

## What changed from Base44
| Base44 piece | Now |
| --- | --- |
| Hosting | GitHub Pages |
| `submitSupportMessage` function | `src/rest/wix-support.js`: sends the message to "My Form" in Wix Forms, so it shows in the Wix dashboard. Not yet tested with a real message |
| `metaCapi` function | Browser Meta Pixel only. Use Wix's Meta integration for server events |
| `trackWixOrder`, auth pages | Not used by the live site; dropped |

## Before pointing pointnemo.store here
1. Add the new site address to the Wix headless OAuth app's allowed redirect domains, or checkout won't return to `/thank-you`.
2. Send a test message through the contact form and check that it shows in the Wix dashboard under Forms & Submissions.
3. Test a full checkout on the github.io URL.
4. Only then change DNS, and only then cancel Base44.
