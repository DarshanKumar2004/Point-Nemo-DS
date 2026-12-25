import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const src = path.resolve(import.meta.dirname, 'src');
// VITE_PREVIEW=1 builds the look-only version: a stand-in cart and no tracking scripts.
const preview = process.env.VITE_PREVIEW === '1';

const quietPreview = {
  name: 'quiet-preview',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html
      .replace(/<!-- Meta Pixel -->[\s\S]*<!-- End Microsoft Clarity -->/, '<meta name="robots" content="noindex" />')
      .replace('</title>', '</title>\n    <meta name="claude:search" content="Preview of a one-product store for a cordless split end trimmer, in black cherry and blush pink. A home page with a lock of hair to trim again and again, a product page with swipeable pictures and a short film, three sets to choose from, a stand-in cart and a mockup of the matching checkout. Nothing can be bought here." />')
      .replace(/\s*<link rel="(dns-prefetch|preconnect)" href="https:\/\/(checkout|www\.wixapis|static\.parastorage)[^>]*>/g, ''),
  },
};

// BASE_PATH: "/<repo>/" for the github.io project URL (set by the deploy workflow),
// "/" once a custom domain points at GitHub Pages.
export default defineConfig({
  base: preview ? './' : process.env.BASE_PATH || '/',
  plugins: [react(), ...(preview ? [quietPreview] : [])],
  build: preview ? { outDir: 'dist-preview', assetsInlineLimit: 1e8, modulePreload: false } : {},
  resolve: {
    alias: [
      ...(preview
        ? [{ find: /^@\/rest\/wix-(store-cart|client)$/, replacement: `${src}/preview/mock-cart.js` }]
        : []),
      { find: '@', replacement: src },
    ],
  },
});
