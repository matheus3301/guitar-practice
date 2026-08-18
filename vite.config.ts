import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), VitePWA({
    disable: process.env.VITE_DISABLE_PWA === 'true',
    registerType: 'autoUpdate',
    includeAssets: [],
    manifest: {
      name: 'Forma — Estudo musical', short_name: 'Forma', description: 'Plataforma local-first de aprendizagem musical.',
      theme_color: '#d95545', background_color: '#f3f5ef', display: 'standalone', start_url: '/', lang: 'pt-BR',
      icons: [{ src: '/forma-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
    },
    workbox: { globPatterns: ['**/*.{js,css,html,json,svg,woff2}'], navigateFallback: '/index.html' },
    devOptions: { enabled: true }
  })],
  server: { port: 5173 },
  preview: { port: 4173 }
});
