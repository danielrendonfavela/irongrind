import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Las fuentes vienen de Google: se guardan al usarlas para verse igual sin señal. */
const fuentes = {
  urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
  handler: 'StaleWhileRevalidate' as const,
  options: { cacheName: 'fuentes', cacheableResponse: { statuses: [0, 200] } },
};

export default defineConfig({
  plugins: [
    react(),
    // La versión nueva se activa al cerrar y abrir la app: nunca recarga a media sesión.
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'script-defer',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'IronGrind',
        short_name: 'IronGrind',
        description: 'Sigue tu rutina de gym y registra tus series.',
        lang: 'es',
        display: 'standalone',
        orientation: 'portrait',
        // Los mismos que --bg en tokens.css.
        background_color: '#eef0ec',
        theme_color: '#eef0ec',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png}'],
        // /__/ son las rutas de login que atiende Firebase Hosting, no la app.
        // Tampoco las del servidor MCP: si no, el service worker respondería con la app.
        navigateFallbackDenylist: [/^\/__\//, /^\/mcp/, /^\/oauth\//, /^\/\.well-known\//],
        runtimeCaching: [fuentes],
      },
    }),
  ],
});
