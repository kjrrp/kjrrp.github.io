// Light/dark theme toggle. Loaded without defer in <head> so a saved choice
// applies before the first paint. With no saved choice the page follows the
// system setting (prefers-color-scheme in style.css).
(function () {
  const KEY = 'theme';
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

  const current = () => root.dataset.theme || (system.matches ? 'dark' : 'light');

  const icon = paths =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  const SUN = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
  const MOON = icon('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>');

  function render(button) {
    const dark = current() === 'dark';
    const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    button.innerHTML = dark ? SUN : MOON;
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const masthead = document.querySelector('.masthead');
    if (!masthead) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    render(button);
    button.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch (e) {}
      render(button);
    });
    system.addEventListener('change', () => render(button));
    masthead.append(button);
  });
})();
