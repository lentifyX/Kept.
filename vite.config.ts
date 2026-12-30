import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // FR-055: versi baru menunggu tombol muat ulang, tidak memuat ulang sendiri.
      registerType: 'prompt',
      includeAssets: ['kept-logo.png'],
      manifest: {
        name: 'Kept',
        short_name: 'Kept',
        description: 'Personal finance tracker that works offline.',
        lang: 'en',
        start_url: '/',
        display: 'standalone',
        background_color: '#F4F1E9',
        theme_color: '#F4F1E9',
        // Pemasangan di Chrome butuh ikon persegi 192 dan 512 px (FR-055).
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,wasm,woff2}'],
        // Berkas WASM SQLite lebih besar dari batas bawaan 2 MB.
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Pengaturan yang diminta PowerSync Web SDK.
  optimizeDeps: {
    exclude: ['@journeyapps/wa-sqlite', '@powersync/web'],
  },
  worker: {
    format: 'es',
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
})
