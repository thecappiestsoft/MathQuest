import type { CategoryDef, Rng, TaskAnswer } from '../types';
import { fmt } from './format';

export type Gen = CategoryDef['generate'];
export type GenOut = ReturnType<Gen>;

export function num(value: number, opts: { tol?: number; unit?: string; display?: string } = {}): TaskAnswer {
  return {
    kind: 'number',
    value,
    tolerance: opts.tol,
    unit: opts.unit,
    display: opts.display ?? fmt(value, 6) + (opts.unit ? ' ' + opts.unit : ''),
  };
}

/** Pytanie wyboru: poprawna + unikalne dystraktory (max 3), wymieszane. */
export function choice(rng: Rng, correct: string, distractors: string[]): TaskAnswer {
  const uniq: string[] = [];
  for (const d of distractors) if (d !== correct && !uniq.includes(d)) uniq.push(d);
  const opts = rng.shuffle([correct, ...rng.shuffle(uniq).slice(0, 3)]);
  return { kind: 'choice', options: opts, correct: opts.indexOf(correct) };
}

/** Dystraktory liczbowe wokół wyniku (różne od niego). */
export function numDistractors(rng: Rng, v: number, spread: number[], integer = true): string[] {
  const out = new Set<string>();
  for (const s of rng.shuffle(spread)) {
    const d = integer ? Math.round(v + s) : v + s;
    if (d !== v) out.add(fmt(d));
  }
  return [...out];
}

/** Zadanie "dopasuj w pary" – prawa kolumna wymieszana. */
export function match(rng: Rng, pairs: [string, string][]): TaskAnswer {
  const right = rng.shuffle(pairs.map((p) => p[1]));
  return { kind: 'match', left: pairs.map((p) => p[0]), right, correct: pairs.map((p) => right.indexOf(p[1])) };
}

/** Zadanie "ułóż w kolejności" – items w prawidłowej kolejności, zwracamy wymieszane. */
export function order(rng: Rng, itemsInOrder: string[], instruction: string): TaskAnswer {
  let shuffled = rng.shuffle(itemsInOrder);
  let guard = 0;
  while (shuffled.every((s, i) => s === itemsInOrder[i]) && guard++ < 10) shuffled = rng.shuffle(itemsInOrder);
  return { kind: 'order', items: shuffled, correct: itemsInOrder.map((s) => shuffled.indexOf(s)), instruction };
}

/** Zadanie "przeciągnij do pojemników". */
export function sort(rng: Rng, entries: [string, number][], bins: string[]): TaskAnswer {
  const sh = rng.shuffle(entries);
  return { kind: 'sort', items: sh.map((e) => e[0]), bins, correct: sh.map((e) => e[1]) };
}

export function nonZero(rng: Rng, min: number, max: number): number {
  let v = 0;
  while (v === 0) v = rng.int(min, max);
  return v;
}
