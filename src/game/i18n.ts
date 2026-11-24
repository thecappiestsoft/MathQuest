// Prosty system dwujęzyczny (PL / EN).
// Język jest ustalany przy starcie aplikacji; zmiana języka przeładowuje aplikację,
// dzięki czemu dane świata, fabuła i generatory zadań są spójnie w jednym języku.
export type Lang = 'pl' | 'en';

const KEY = 'mathquest:v1:lang';

function detect(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'pl' || saved === 'en') return saved;
  } catch { /* brak dostępu do localStorage */ }
  try {
    return (navigator.language || 'pl').toLowerCase().startsWith('pl') ? 'pl' : 'en';
  } catch { return 'pl'; }
}

let current: Lang = detect();

export function getLang(): Lang { return current; }

/** Tekst w bieżącym języku. */
export function T(pl: string, en: string): string { return current === 'en' ? en : pl; }

export function locale(): string { return current === 'en' ? 'en-GB' : 'pl-PL'; }

/** Zmienia język, zapamiętuje wybór i przeładowuje aplikację (z zachowaniem profilu i ekranu). */
export function switchLang(l: Lang, restore?: { profileId?: string; screen?: unknown }) {
  if (l === current) return;
  try { localStorage.setItem(KEY, l); } catch { /* ignoruj */ }
  try { if (restore) sessionStorage.setItem('mathquest:restore', JSON.stringify(restore)); } catch { /* ignoruj */ }
  current = l;
  try { location.reload(); } catch { /* jeśli przeładowanie jest zablokowane, UI i tak odświeży się częściowo */ }
}

let restoreCache: { profileId?: string; screen?: unknown } | null | undefined;

/** Stan zapisany przed przeładowaniem (odczytywany raz, potem z pamięci). */
export function takeRestore(): { profileId?: string; screen?: unknown } | null {
  if (restoreCache !== undefined) return restoreCache;
  try {
    const raw = sessionStorage.getItem('mathquest:restore');
    sessionStorage.removeItem('mathquest:restore');
    restoreCache = raw ? JSON.parse(raw) : null;
  } catch { restoreCache = null; }
  return restoreCache ?? null;
}

/** Wyłącznie do testów automatycznych. */
export function __setLangForTests(l: Lang) { current = l; }
