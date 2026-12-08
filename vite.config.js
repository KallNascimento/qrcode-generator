import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from GitHub Pages at /qrcode-generator/
export default defineConfig({
  base: '/qrcode-generator/',
  plugins: [react()],
});
