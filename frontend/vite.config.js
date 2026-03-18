import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl'; // 1. Add this import

export default defineConfig({
  plugins: [
    react(),
    basicSsl(), // 2. Add the plugin here
  ],
  server: {
    host: true,
  https: false, // use HTTP on localhost for easier local testing (localhost is a secure context for WebAuthn)
    proxy: {
      '/api': {
        target: 'http://localhost:5002',
        changeOrigin: true,
        secure: false, // 4. Add this to allow proxying from HTTPS to HTTP backend
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});