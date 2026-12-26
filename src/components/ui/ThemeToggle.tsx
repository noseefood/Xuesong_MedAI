'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, Monitor, Moon, Sun } from 'lucide-react';
import { themeKey, type Theme } from '@/lib/theme';

function applyTheme(preference: Theme) {
  const root = document.documentElement;
  const dark = preference === 'dark' ||
    (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.preference = preference;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const value = document.documentElement.dataset.preference;
    if (value === 'dark' || value === 'system') setTheme(value);
  }, []);

  useEffect(() => {
    if (theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => applyTheme('system');
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [theme]);

  function changeTheme(value: Theme) {
    applyTheme(value);
    setTheme(value);
    try {
      localStorage.setItem(themeKey, JSON.stringify({ state: { theme: value }, version: 0 }));
    } catch {
      // The control still works for the open page if the browser blocks storage.
    }
  }

  return (
    <label className="theme-picker" title="Change theme">
      <Sun className="theme-light" size={19} aria-hidden />
      <Moon className="theme-dark" size={18} aria-hidden />
      <Monitor className="theme-system" size={18} aria-hidden />
      <ChevronDown size={13} aria-hidden />
      <select aria-label="Color theme" value={theme} onChange={(e) => changeTheme(e.target.value as Theme)}>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="system">System</option>
      </select>
    </label>
  );
}
