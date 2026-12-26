// Writes dist/<route>/index.html for each public route, each with its own
// title, description and canonical URL. GitHub Pages then answers these URLs
// with 200 instead of 404.html's 404 status, so search engines index them.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PRICE = (readFileSync(new URL('../src/data/trimmer.js', import.meta.url), 'utf8')).match(/^  trimmer: "([\d.]+)"/m)[1];
const SITE = 'https://pointnemo.store';
const DIST = 'dist';

const ROUTES = [
  { path: '/', title: 'Point Nemo | Trim the split ends. Keep the length.' },
  {
    path: '/split-end-trimmer',
    title: 'Cordless Split End Trimmer | Point Nemo',
    type: 'product',
    // Search engines read the price here, from PRICES in src/data/trimmer.js.
    product: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Cordless Split End Trimmer',
      description: 'A cordless trimmer that takes off only the tips that stick out, so your hair keeps its length. Free tracked shipping and a 30-day money-back guarantee.',
      image: [`${SITE}/media/trimmer-share.jpg`],
      brand: { '@type': 'Brand', name: 'Point Nemo' },
      offers: { '@type': 'Offer', priceCurrency: 'USD', price: PRICE, availability: 'https://schema.org/InStock' },
    },
  },
  {
    path: '/about',
    title: 'About Point Nemo',
    description: 'Point Nemo is a very small online shop that sells one thing at a time.',
  },
  {
    path: '/contact',
    title: 'Contact and order help | Point Nemo',
    description: 'Questions about an order, shipping or a return? Send Point Nemo a message and we reply within one business day.',
  },
  { path: '/policies/shipping', title: 'Shipping | Point Nemo', description: 'Free tracked shipping on every Point Nemo order: costs, tracking and lost parcels.' },
  { path: '/policies/guarantee', title: '30-day money-back guarantee | Point Nemo', description: 'Not happy? Tell us within 30 days of delivery and we refund you. Nothing to post back.' },
  { path: '/policies/privacy', title: 'Privacy | Point Nemo', description: 'What Point Nemo collects, why, and how to ask for it to be deleted.' },
  { path: '/policies/terms', title: 'Terms of service | Point Nemo', description: 'The terms that apply to orders on pointnemo.store.' },
  { path: '/checkout', title: 'Checkout | Point Nemo', noindex: true },
  { path: '/thank-you', title: 'Thank you | Point Nemo', noindex: true },
  // Old printer addresses open the front page, and stay out of search results.
  { path: '/ai-voice-sticker-printer', title: 'Point Nemo', noindex: true },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const base = readFileSync(join(DIST, 'index.html'), 'utf8');

for (const r of ROUTES) {
  const url = SITE + (r.path === '/' ? '/' : r.path);
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace('</head>', `    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n${r.noindex ? '    <meta name="robots" content="noindex" />\n' : ''}  </head>`);
  if (r.type) html = html.replace(/(<meta property="og:type" content=")[^"]*/, `$1${r.type}`);
  if (r.product) html = html.replace('</head>', () => `    <script type="application/ld+json">${JSON.stringify(r.product)}</script>\n  </head>`);
  if (r.description) {
    const d = esc(r.description);
    html = html
      .replace(/(<meta name="description" content=")[^"]*/, `$1${d}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${d}`)
      .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${d}`);
  }
  const dir = r.path === '/' ? DIST : join(DIST, r.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

const today = new Date().toISOString().slice(0, 10);
const urls = ROUTES.filter((r) => !r.noindex)
  .map((r) => `  <url><loc>${SITE}${r.path === '/' ? '/' : r.path}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n');
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
console.log(`prerendered ${ROUTES.length} routes + sitemap.xml`);
