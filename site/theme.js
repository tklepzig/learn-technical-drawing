{
  const STORAGE_THEME = 'ltd_theme';
  const prefersDark = matchMedia('(prefers-color-scheme: dark)');

  // Storage can throw when the browser blocks it; the choice then lasts for this page only.
  const readChoice = () => {
    try { return localStorage.getItem(STORAGE_THEME); } catch { return null; }
  };
  const saveChoice = theme => {
    try { localStorage.setItem(STORAGE_THEME, theme); } catch { /* storage blocked */ }
  };

  const root = document.documentElement;
  const systemTheme = () => (prefersDark.matches ? 'dark' : 'light');
  const currentTheme = () => root.dataset.theme ?? systemTheme();
  const otherTheme = () => (currentTheme() === 'dark' ? 'light' : 'dark');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  const renderLabel = () => { button.textContent = otherTheme() === 'light' ? 'Light mode' : 'Dark mode'; };

  const applyChoice = () => {
    const choice = readChoice();
    if (choice === 'light' || choice === 'dark') root.dataset.theme = choice;
    renderLabel();
  };

  button.addEventListener('click', () => {
    const theme = otherTheme();
    root.dataset.theme = theme;
    saveChoice(theme);
    renderLabel();
  });
  prefersDark.addEventListener('change', renderLabel);
  // A page restored by the Back button keeps its old theme unless it is applied again.
  addEventListener('pageshow', applyChoice);
  addEventListener('DOMContentLoaded', () => document.querySelector('.site').append(button));

  applyChoice();
}
