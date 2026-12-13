import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base './' works seamlessly on both GitHub Pages subpaths (/chehr/)
// and a custom root domain (e.g. chehr.ir) without reconfiguration.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('/src/data/packs/egypt-')) {
            return 'data-egypt';
          }
          if (id.includes('/src/data/packs/greece-')) {
            return 'data-greece';
          }
          if (id.includes('/src/data/packs/norse')) {
            return 'data-norse';
          }
          if (id.includes('/src/data/packs/shahnameh')) {
            return 'data-shahnameh';
          }
          if (id.includes('/src/data/packs/')) {
            return 'data-iran';
          }
          if (id.includes('/src/data/stories')) {
            return 'data-stories';
          }
          if (id.includes('/src/data/guides')) {
            return 'data-guides';
          }
          return undefined;
        },
      },
    },
  },
});
