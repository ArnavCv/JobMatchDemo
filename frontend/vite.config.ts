import basicSsl from '@vitejs/plugin-basic-ssl'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const API_TARGET = process.env.API_TARGET ?? 'http://127.0.0.1:8000'

// `npm run dev`        -> http, reachable on your network
// `npm run dev:https`  -> https with a self-signed cert, needed for mic access on a phone
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'https' ? [basicSsl()] : [])],
  server: {
    host: true,
    port: 5173,
    // The browser only talks to Vite; Vite forwards API and upload requests to FastAPI.
    // Same origin means no CORS setup and the phone only needs to reach one address.
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/static': { target: API_TARGET, changeOrigin: true },
    },
  },
}))
