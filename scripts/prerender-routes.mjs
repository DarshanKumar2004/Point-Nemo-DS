// Writes dist/<route>/index.html for each public route, each with its own
// title, description and canonical URL. GitHub Pages then answers these URLs
// with 200 instead of 404.html's 404 status, so search engines index them.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://pointnemo.store';
const DIST = 'dist';

const ROUTES = [
  { path: '/', title: 'AI Voice Sticker Printer for Kids | Point Nemo' },
  {
    path: '/ai-voice-sticker-printer',
    title: 'AI Voice Sticker Printer for Kids | Point Nemo',
  },
  {
    path: '/about',
    title: 'About Point Nemo',
    description: 'Point Nemo is a small online shop, starting with the AI Voice Sticker Printer for kids.',
  },
  {
    path: '/contact',
    title: 'Contact and order help | Point Nemo',
    description: 'Questions about an order, shipping or a return? Send Point Nemo a message and we reply within one business day.',
  },
  { path: '/policies/shipping', title: 'Shipping | Point Nemo', description: 'Free tracked shipping on every Point Nemo order: delivery times and tracking.' },
  { path: '/policies/guarantee', title: '30-day money-back guarantee | Point Nemo', description: 'Not happy? Send your Point Nemo order back within 30 days of delivery and we refund you.' },
  { path: '/policies/privacy', title: 'Privacy | Point Nemo', description: 'What Point Nemo collects, why, and how to ask for it to be deleted.' },
  { path: '/policies/terms', title: 'Terms of service | Point Nemo', description: 'The terms that apply to orders on pointnemo.store.' },
  { path: '/thank-you', title: 'Thank you | Point Nemo', noindex: true },
  { path: '/new', title: 'Point Nemo | Draft preview', noindex: true },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const base = readFileSync(join(DIST, 'index.html'), 'utf8');

for (const r of ROUTES) {
  const url = SITE + (r.path === '/' ? '/' : r.path);
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace('</head>', `    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n${r.noindex ? '    <meta name="robots" content="noindex" />\n' : ''}  </head>`);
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
