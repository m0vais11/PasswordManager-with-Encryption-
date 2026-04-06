import { useEffect, useState } from 'react';

export function useTheme() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = localStorage.getItem('vault-theme');
    // Default to dark
    return stored ? stored === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('vault-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Apply on first render (avoids flash of wrong theme)
  useEffect(() => {
    const stored = localStorage.getItem('vault-theme');
    const dark   = stored ? stored === 'dark' : true;
    document.documentElement.classList.toggle('dark', dark);
  }, []);

  return { isDark, toggle: () => setIsDark(d => !d) };
}
