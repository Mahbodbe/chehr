import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App';

// Restore clean History API path redirected from GitHub Pages 404.html
try {
  const saved = sessionStorage.getItem('chehr-spa-redirect');
  if (saved) {
    sessionStorage.removeItem('chehr-spa-redirect');
    window.history.replaceState(null, '', saved);
  }
} catch {}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Safety net for stale tabs trying to lazy-load a removed chunk hash after a new deploy
window.addEventListener('vite:preloadError', () => {
  window.location.reload();
});

// Register minimal offline-first PWA service worker in production
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
