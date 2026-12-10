import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'color-scheme';

function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredScheme(): 'light' | 'dark' | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaScheme(scheme: 'light' | 'dark' | null) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = scheme ?? 'light dark';
  }
}

export function ThemeToggle() {
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        applyMetaScheme(getStoredScheme());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleToggle = () => {
    const system = getSystemScheme();
    const current = getStoredScheme() ?? system;
    const target: 'light' | 'dark' = current === 'dark' ? 'light' : 'dark';

    // Per modern-web-guidance: if target matches current system preference,
    // remove stored override so the site returns to following OS changes.
    if (target === system) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors; still apply to current document
      }
      applyMetaScheme(null);
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        // Ignore storage errors; still apply to current document
      }
      applyMetaScheme(target);
    }
  };

  return (
    <button
      type="button"
      className="btn btn-icon"
      onClick={handleToggle}
      title="تغییر پوسته (پوست‌نوشته / ابسیدین)"
    >
      <span className="theme-icon-sun" aria-hidden="true">
        <Sun size={18} />
      </span>
      <span className="theme-icon-moon" aria-hidden="true">
        <Moon size={18} />
      </span>
      <span className="sr-only">تغییر حالت روشن و تاریک</span>
    </button>
  );
}
