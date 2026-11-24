// Centralny moduł zadań matematycznych: rejestr kategorii + fabryka zadań.
import type { CategoryDef, CategoryId, Difficulty, EduLevel, Task } from '../types';
import { CATEGORIES_A } from './genA';
import { CATEGORIES_B } from './genB';
import { CATEGORIES_C } from './genC';
import { createRng } from './rng';
import { getLang } from '../i18n';
import { T } from '../i18n';

/** Wersja angielska: waluta, skróty jednostek i kropka dziesiętna w tekstach zadań. */
function localizeEn<T>(v: T): T {
  if (typeof v === 'string') {
    return v.replace(/(\d),(\d)/g, '$1.$2').replace(/zł/g, 'PLN').replace(/ szt\./g, ' pcs').replace(/\[szt\.\]/g, '[pcs]') as unknown as T;
  }
  if (Array.isArray(v)) return v.map(localizeEn) as unknown as T;
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === 'template' ? (x as string).replace(/zł/g, 'PLN').replace(/ szt\./g, ' pcs').replace(/(\d),(\d)/g, '$1.$2') : localizeEn(x);
    return o as T;
  }
  return v;
}

export const ALL_CATEGORIES: CategoryDef[] = [...CATEGORIES_A, ...CATEGORIES_B, ...CATEGORIES_C];
export const CATEGORY_MAP: Record<CategoryId, CategoryDef> = Object.fromEntries(ALL_CATEGORIES.map((c) => [c.id, c]));

export function categoriesFor(level: EduLevel): CategoryDef[] {
  return ALL_CATEGORIES.filter((c) => c.level === level);
}

export const POINTS: Record<Difficulty, number> = { 1: 10, 2: 20, 3: 30 };

let counter = 0;

/** Tworzy zadanie z danej kategorii. Ziarno pozwala odtworzyć identyczne zadanie. */
export function createTask(categoryId: CategoryId, difficulty: Difficulty, seed?: number): Task {
  const cat = CATEGORY_MAP[categoryId];
  if (!cat) throw new Error(T('Nieznana kategoria: ', 'Unknown category: ') + categoryId);
  const s = seed ?? (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) + counter++;
  const rng = createRng(s);
  const raw = cat.generate(difficulty, rng);
  const body = getLang() === 'en' ? localizeEn(raw) : raw;
  return {
    ...body,
    id: `${categoryId}-${difficulty}-${s >>> 0}`,
    category: categoryId,
    eduLevel: cat.level,
    difficulty,
    points: POINTS[difficulty],
  };
}

export function clampDifficulty(d: number): Difficulty {
  return (d < 1 ? 1 : d > 3 ? 3 : Math.round(d)) as Difficulty;
}

/** Losuje kategorię z listy z pominięciem wyłączonych przez nauczyciela. */
export function pickCategory(pool: CategoryId[], disabled: CategoryId[] = []): CategoryId {
  const allowed = pool.filter((c) => !disabled.includes(c));
  const list = allowed.length ? allowed : pool;
  return list[Math.floor(Math.random() * list.length)];
}
