import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// The game is served from https://jimeneazy.github.io/rocket-wheels/
export default defineConfig({
  base: '/rocket-wheels/',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Rocket Wheels',
        short_name: 'Rocket Wheels',
        description: 'Build cars, launch ramps, do flips.',
        start_url: '/rocket-wheels/',
        scope: '/rocket-wheels/',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#13808c',
        theme_color: '#13808c',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'CacheFirst',
            options: { cacheName: 'fonts', expiration: { maxEntries: 20, maxAgeSeconds: 31536000 } }
          }
        ]
      }
    })
  ]
});
