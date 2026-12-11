import '@fontsource/barlow/latin-300.css';
import '@fontsource/barlow/latin-400.css';
import '@fontsource/cutive-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { THEME_STORAGE_KEY } from '../lib/theme';
import './globals.css';

export const metadata: Metadata = {
  title: 'Quick API — JSON mock endpoints',
  description: 'Paste sample JSON and get a public endpoint for your frontend.',
};

const restoreTheme = `try {
  const theme = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
  if (theme === 'paper' || theme === 'night') {
    document.documentElement.dataset.theme = theme;
  }
} catch {}`;

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
