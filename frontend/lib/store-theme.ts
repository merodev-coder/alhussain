export const THEME_STORAGE_KEY = 'alhussain_theme'

export const storefrontThemeScript = `(() => {
  if (location.pathname.split('/')[1] === 'rezq-admin') return;
  let theme;
  try { theme = localStorage.getItem('${THEME_STORAGE_KEY}'); } catch {}
  document.documentElement.classList.toggle('dark',
    theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches));
})()`
