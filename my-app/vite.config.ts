import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import fs from 'node:fs'
import path from 'node:path'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true,
      },
      manifest: {
        name: 'Серверы для рендеринга',
        short_name: 'RenderServerUnits',
        start_url: '/RenderTimeEstimator-frontend/',
        scope: '/RenderTimeEstimator-frontend/',
        display: 'standalone',
        background_color: '#e9f5ff',
        theme_color: '#007aff',
        orientation: 'portrait-primary',
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  base: "/RenderTimeEstimator-frontend/",
  server: {
    https: {
      key: fs.readFileSync(path.resolve(import.meta.dirname, 'cert.key')),
      cert: fs.readFileSync(path.resolve(import.meta.dirname, 'cert.crt')),
    },
    proxy: {
      "/api": {
        target: "http://host.docker.internal:8080",
        changeOrigin: true,
      },
      // файлы (изображения и видео) из MinIO (S3)
      "/render-assets": {
        target: "http://host.docker.internal:9000",
        changeOrigin: true,
      },
    },
    watch: { // нужно для hot-reload при использовании docker
        usePolling: true,
    }, 
    host: true, // нужно, чтобы правильно работал маппинг портов в docker-контейнере
    strictPort: true, // необязательно
    port: 3000, // можете заменить на любой другой порт
  },
});
