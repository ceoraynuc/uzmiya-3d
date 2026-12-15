import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { seo } from './seo';

declare const process: { env: Record<string, string | undefined> };

// GitHub Pages serves the site from /uzmiya-3d/
export default defineConfig({
  // GitHub Pages serves from /uzmiya-3d/ (the deploy workflow sets BASE_PATH).
  // Vercel, Netlify, Railway, Wasmer etc. serve from the root.
  base: process.env.BASE_PATH || '/',
  plugins: [react(), seo('https://ceoraynuc.github.io/uzmiya-3d')],
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'], r3f: ['@react-three/fiber'] },
      },
    },
  },
});
