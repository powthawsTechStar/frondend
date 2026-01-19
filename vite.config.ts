
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001, // Changed to match current frontend port
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://127.0.0.1:5001',
        changeOrigin: true
      }
    }
  },
  preview: {
    port: 3001 // Also set preview port
  }
})


