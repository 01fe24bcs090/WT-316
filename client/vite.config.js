// ============================================================
// Vite Configuration for Prime Video Client
// ============================================================
// - React plugin for JSX/Fast Refresh
// - Proxy /api requests to backend at localhost:5000
// ============================================================

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy all /api calls to the Express backend
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
