import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base './' works seamlessly on both GitHub Pages subpaths (/chehr/)
// and a custom root domain (e.g. chehr.ir) without reconfiguration.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'esnext',
  },
});
