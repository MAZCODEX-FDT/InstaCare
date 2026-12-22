import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  // GitHub Pages serves the site from /InstaCare/; set VITE_BASE=/ for a custom domain
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  // `npm run api` serves the PHP booking API locally
  server: { proxy: { '/api': 'http://localhost:8099' } },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
})
