export type Theme = 'light' | 'dark' | 'system';
export const themeKey = 'theme-storage';

// Keep the previous storage format. Only an explicit "system" choice follows the OS.
// The static HTML and CSS are already light, even when storage is unavailable.
export const themeScript = `(() => {
  try {
    const preference = JSON.parse(localStorage.getItem('${themeKey}'))?.state?.theme;
    if (preference !== 'dark' && preference !== 'system') return;
    const root = document.documentElement;
    root.dataset.preference = preference;
    if (preference === 'dark' || matchMedia('(prefers-color-scheme: dark)').matches) {
      root.classList.replace('light', 'dark');
      root.dataset.theme = 'dark';
    }
  } catch {}
})();`;
