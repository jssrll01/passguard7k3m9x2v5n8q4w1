/// <reference types="vitest" />
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
// Meta CSP is injected at build only: Vite's dev server needs an inline script for React refresh.
const csp = (): Plugin => ({ name: 'passguard-csp', apply: 'build', transformIndexHtml: { order: 'post', handler: (html) => html.replace('<!--CSP-->', `<meta http-equiv="Content-Security-Policy" content="${CSP}"/>`) } })
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), csp(), VitePWA({
    registerType: 'prompt',
    includeAssets: ['icon.svg', 'favicon-32.png', 'apple-touch-icon.png'],
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,woff,webmanifest}'], navigateFallback: 'index.html', cleanupOutdatedCaches: true, mode: 'development' },
    manifest: { name: 'PassGuard', short_name: 'PassGuard', lang: 'en', description: 'Analyze password strength and generate stronger passwords, 100% locally.',
      display: 'standalone', orientation: 'any', background_color: '#070B14', theme_color: '#070B14', categories: ['security', 'utilities'],
      icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
      shortcuts: [{ name: 'Analyze Password', url: 'analyzer' }, { name: 'Generate Password', url: 'generator' }] },
  })],
  worker: { format: 'es' },
  build: { rollupOptions: { output: { manualChunks(id) {
    if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
    if (id.includes('framer-motion')) return 'motion'
    if (id.includes('lucide-react')) return 'icons'
    if (id.includes('/src/core/data/')) return 'wordlists'
  } } } },
  test: { environment: 'jsdom', globals: true, setupFiles: ['./src/tests/setup.ts'], exclude: ['e2e/**', 'node_modules/**'] },
})
