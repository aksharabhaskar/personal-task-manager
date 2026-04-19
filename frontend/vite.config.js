import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/api': {
        target: process.env.API_HOST ? `http://${process.env.API_HOST}:3001` : 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});
