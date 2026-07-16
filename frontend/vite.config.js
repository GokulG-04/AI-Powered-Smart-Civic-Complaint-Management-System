import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    proxy: {
      '/complaints': 'http://localhost:8000',
      '/classify': 'http://localhost:8000',
      '/dashboard': 'http://localhost:8000',
      '/rpa': 'http://localhost:8000',
    },
  },
})
