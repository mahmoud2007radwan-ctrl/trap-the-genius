import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/trap-the-genius/',
  server: {
    // The game calls /api/matches. Without this the request would hit the
    // Vite dev server and 404; the Express API listens on 3001.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
