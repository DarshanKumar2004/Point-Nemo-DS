# Point Nemo storefront

The pointnemo.store storefront, moved off Base44. It's a static React + Vite site for GitHub Pages.
Wix still runs the catalog, cart, checkout (checkout.pointnemo.store) and payments through the
Wix headless REST API (`src/rest/`).

## Pages
- `/` and `/ai-voice-sticker-printer`: the sticker printer store (live product).
- `/new`: placeholder landing page for the next product (noindex, not linked from the store).
  All of its copy is in `src/data/nextBrand.js`. Palette tokens: `abyss`, `tide`, `seafoam`, `shell`, `drift` in `tailwind.config.js`.
- `/about`, `/contact`, `/policies/:policy`, `/thank-you`.

## Develop
```
npm install
npm run dev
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
| `submitSupportMessage` function | `VITE_CONTACT_FORM_ENDPOINT` (repo variable `CONTACT_FORM_ENDPOINT`): any form service that takes a JSON POST, e.g. Formspree |
| `ProductReview` entity | `src/data/reviews.js` (empty; the section and stars stay hidden until real reviews are added) |
| `metaCapi` function | Browser Meta Pixel only. Use Wix's Meta integration for server events |
| `trackWixOrder`, auth pages | Not used by the live site; dropped |
| Images/videos on media.base44.com | Still linked from there. Re-host before cancelling Base44 |

## Before pointing pointnemo.store here
1. Add the new site address to the Wix headless OAuth app's allowed redirect domains, or checkout won't return to `/thank-you`.
2. Re-host the media.base44.com files (search `media.base44.com` in `src/` and `index.html`).
3. Set `CONTACT_FORM_ENDPOINT`.
4. Test a full checkout on the github.io URL.
5. Only then change DNS, and only then cancel Base44.
