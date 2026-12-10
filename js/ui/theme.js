/**
 * Hell-/Dunkelmodus: Umschalten per Button, Speicherung im localStorage.
 * Ohne gespeicherte Wahl folgt die Seite der Systemeinstellung.
 */

const STORAGE_KEY = 'theme';
const root = document.documentElement;
const systemLight = window.matchMedia('(prefers-color-scheme: light)');

function currentTheme() {
  return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function applyTheme(theme, button) {
  root.setAttribute('data-theme', theme);
  const next = theme === 'light' ? 'Dunkelmodus' : 'Hellmodus';
  button.setAttribute('aria-label', `${next} aktivieren`);
  button.setAttribute('aria-pressed', String(theme === 'light'));
}

export function initTheme() {
  const button = document.querySelector('[data-theme-toggle]');
  if (!button) return;

  applyTheme(currentTheme(), button);

  button.addEventListener('click', () => {
    const theme = currentTheme() === 'light' ? 'dark' : 'light';
    applyTheme(theme, button);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* Speichern nicht möglich (z. B. privater Modus) – Theme gilt nur für diese Sitzung. */
    }
  });

  systemLight.addEventListener('change', (event) => {
    if (localStorage.getItem(STORAGE_KEY)) return;
    applyTheme(event.matches ? 'light' : 'dark', button);
  });
}
