import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: "/RenderTimeEstimator-frontend/",
  server: {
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