import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function stampServiceWorker(): Plugin {
  return {
    name: 'stamp-service-worker',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const assetsDir = path.join(distDir, 'assets');
      const assetFiles = fs.existsSync(assetsDir)
        ? fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js') || f.endsWith('.css')).sort()
        : [];
      const hash = crypto
        .createHash('sha256')
        .update(assetFiles.join('|'))
        .digest('hex')
        .slice(0, 10);
      const precacheList = assetFiles.map((f) => `./assets/${f}`);
      const src = fs.readFileSync(swPath, 'utf8');
      fs.writeFileSync(
        swPath,
        src
          .replace(/__BUILD_HASH__/g, hash)
          .replace(/\/\*__PRECACHE_ASSETS__\*\//g, JSON.stringify(precacheList)),
        'utf8'
      );
    },
  };
}

// Relative base './' works seamlessly on both GitHub Pages subpaths (/chehr/)
// and a custom root domain (e.g. chehr.ir) without reconfiguration.
export default defineConfig({
  plugins: [react(), stampServiceWorker()],
  base: './',
  build: {
    target: 'es2020',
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
