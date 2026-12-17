import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BASE_PATH: "/Point-Nemo-ds/" for the github.io project URL (set by the deploy workflow),
// "/" once a custom domain points at GitHub Pages.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
});
