import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  root: 'client',
  base: '/',
  esbuild: {
    drop: ['console', 'debugger'],
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          firebase: ['firebase/app', 'firebase/auth'],
        }
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    fs: {
      allow: ['..']
    }
  }
})
