// Vite build for the Inertia admin panel (tutorial 34). Output goes to public/build and is committed, so a server
// needs no Node. While working on the admin run `npm run dev` (vite build --watch) and reload the page: the
// Content-Security-Policy allows scripts from this site only, so the Vite dev server is not used.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

export default defineConfig({
  base: '/build/',
  plugins: [react(), tailwindcss()],
  publicDir: false,
  build: {
    outDir: 'public/build',
    emptyOutDir: true,
    manifest: true,
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: 'resources/js/app.tsx' },
  },
  resolve: { alias: { '@': resolve(__dirname, 'resources/js') } },
})
