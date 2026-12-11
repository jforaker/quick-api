'use client';

import { useEffect, useState } from 'react';
import { COLOR_PREFERENCE, THEME_STORAGE_KEY } from '../lib/theme';

type Theme = 'paper' | 'night';

function activeTheme(): Theme {
  const theme = document.documentElement.dataset.theme;
  if (theme === 'paper' || theme === 'night') return theme;
  return window.matchMedia(COLOR_PREFERENCE).matches ? 'night' : 'paper';
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const preference = window.matchMedia(COLOR_PREFERENCE);
    const syncTheme = () => setTheme(activeTheme());
    preference.addEventListener('change', syncTheme);
    syncTheme();
    return () => preference.removeEventListener('change', syncTheme);
  }, []);

  function toggleTheme() {
    const nextTheme = activeTheme() === 'paper' ? 'night' : 'paper';
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The selected theme still applies when storage is unavailable.
    }
  }

  const isNight = theme === 'night';
  const label = theme
    ? `Current theme: ${isNight ? 'Night' : 'Paper'}. Switch to ${isNight ? 'Paper' : 'Night'}`
    : 'Switch theme';

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title="Switch theme"
      onClick={toggleTheme}
    >
      <svg
        className="theme-icon theme-icon-paper"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
          <path transform="translate(1.5 0)" d="M11.5 17a5.5 5.5 0 0 1 11 0" />
          <path
            transform="translate(1.5 0)"
            d="M17 5v3M9.5 7.2l1.8 2.6M24.5 7.2l-1.8 2.6M5.8 11.8l2.7 1.5M28.2 11.8l-2.7 1.5M5.5 17h2.5M26 17h2.5"
          />
          <path
            d="M3 23c3 3 6.5.4 10-2 3.2-2.2 6.1-3.9 8.4-3.1 1.8.6 2.1 2.3 1.1 2.8-.8.4-1.1-.7-2.2-.5-1.4.2-2 1.6-1.5 2.6 1.2 2.5 5.2.9 8.1.9 1.1 0 1.9.2 2.6.6"
            strokeLinejoin="round"
          />
        </g>
      </svg>
      <svg
        className="theme-icon theme-icon-night"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round">
          <path
            d="M23.5 21.5A9 9 0 0 1 12 10a9 9 0 1 0 11.5 11.5Z"
            strokeLinejoin="round"
          />
          <path d="M21 5.5v4M19 7.5h4M26 12v3M24.5 13.5h3" />
        </g>
        <circle cx="17" cy="14" r=".8" fill="currentColor" />
      </svg>
    </button>
  );
}
