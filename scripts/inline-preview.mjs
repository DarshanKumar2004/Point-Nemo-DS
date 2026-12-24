// Folds dist-preview into one HTML file that opens anywhere, with no server.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'dist-preview';
const read = (p) => readFileSync(join(DIR, p.replace(/^\.\//, '')), 'utf8');
let script = '';
let html = readFileSync(join(DIR, 'index.html'), 'utf8')
  .replace(/<link rel="stylesheet"[^>]*href="(\.\/[^"]+)"[^>]*>/g, (_, p) => `<style>${read(p)}</style>`)
  .replace(/<script type="module"[^>]*src="(\.\/[^"]+)"[^>]*><\/script>/g, (_, p) => {
    script += read(p).replace(/<\/script/gi, '<\\/script');
    return '';
  });
html = html.replace('</body>', () => `<script type="module">${script}</script>\n</body>`);
writeFileSync(join(DIR, 'preview.html'), html);
console.log(`preview.html ${(html.length / 1024).toFixed(0)} KB`);
