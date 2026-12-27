import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        // the browser tests use another backend, with the test database
        target: process.env.BACKEND_URL ?? 'http://localhost:3003',
        changeOrigin: true
      }
    }
  },
  test: {
    // jsdom plays the browser, so the tests can draw components
    environment: 'jsdom',
    // test and expect work without an import
    globals: true,
    setupFiles: './testSetup.js'
  }
})
