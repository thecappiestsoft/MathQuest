// Motyw jasny / ciemny: atrybut data-theme na <html>, wybór zapamiętany w przeglądarce.
import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'mathquest:v1:theme';
const EVT = 'mathquest-theme';

function saved(): Theme | null {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch { return null; }
}
function system(): Theme {
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch { return 'dark'; }
}

export function currentTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === 'light' || t === 'dark' ? t : saved() ?? system();
}

function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  window.dispatchEvent(new CustomEvent(EVT, { detail: t }));
}

/** Wywoływane przy starcie: zapisany wybór, a bez niego motyw systemu (śledzony na bieżąco). */
export function initTheme() {
  apply(saved() ?? system());
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!saved()) apply(system()); });
  } catch { /* starsze przeglądarki */ }
}

export function setTheme(t: Theme) {
  try { localStorage.setItem(KEY, t); } catch { /* tryb prywatny */ }
  apply(t);
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const [t, setT] = useState<Theme>(currentTheme);
  useEffect(() => {
    const on = (e: Event) => setT((e as CustomEvent<Theme>).detail);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return [t, setTheme];
}
