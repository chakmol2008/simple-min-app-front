import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE нужен для GitHub Pages: приложение живёт по адресу
// https://<user>.github.io/<repo>/, поэтому base = "/<repo>/".
const base = process.env.VITE_BASE || '/'

// Во время `npm run dev` запросы /api/ можно проксировать на локальный API:
// docker compose up api, затем VITE_API_PROXY=http://localhost:8110 npm run dev
const apiProxy = process.env.VITE_API_PROXY

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: apiProxy
      ? {
          '/api': {
            target: apiProxy,
            changeOrigin: true,
          },
        }
      : undefined,
  },
})
