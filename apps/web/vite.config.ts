import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Digital Realms',
        short_name: 'Digital Realms',
        description: 'Raise, understand, and evolve a persistent digital partner.',
        theme_color: '#17211d',
        background_color: '#f4f0e7',
        display: 'standalone',
        start_url: '/habitat',
      },
      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        importScripts: ['/pwa-update.js'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/pwa-refresh\.html$/],
        runtimeCaching: [],
      },
    }),
  ],
});
