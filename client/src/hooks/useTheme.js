import { useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'jalraksha_theme_mode';
const VALID_MODES = ['system', 'light', 'dark'];

function getInitialThemeMode() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return VALID_MODES.includes(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

export function useTheme() {
  const [themeMode, setThemeMode] = useState(getInitialThemeMode);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldUseDark =
        themeMode === 'dark' || (themeMode === 'system' && mediaQuery.matches);

      root.classList.toggle('dark', shouldUseDark);
      root.style.colorScheme = shouldUseDark ? 'dark' : 'light';
    };

    applyTheme();

    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage errors
    }

    if (themeMode === 'system') {
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [themeMode]);

  const cycleTheme = () => {
    setThemeMode((prev) => {
      if (prev === 'system') return 'light';
      if (prev === 'light') return 'dark';
      return 'system';
    });
  };

  return { themeMode, setThemeMode, cycleTheme };
}
