import type { MistakeType, Task } from '../types';
import { fmt } from './format';
import { T } from '../i18n';

/**
 * Parsuje odpowiedź ucznia: obsługuje przecinek i kropkę, znak minus (również −),
 * ułamki zwykłe (3/4, -5/2), liczby mieszane (1 1/2), procenty (25%), spacje,
 * zapis "x = 5" oraz jednostki dopisane na końcu (np. "12 cm").
 */
export function parseNumber(raw: string): number | null {
  if (raw == null) return null;
  let s = String(raw).trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/[−–—]/g, '-').replace(/ /g, ' ');
  s = s.replace(/^[a-z]\s*=\s*/, ''); // x = 5
  s = s.replace(/\s*(l\/100\s*km|km\/h|m\/s|mb\/s|g\/cm³)\s*$/i, '');
  // usuwamy dowolną jednostkę / opis dopisany po liczbie (np. "12 cm²", "5 kryształów", "2 p.p.")
  s = s.replace(/[^\d]+$/u, (tail) => (/^\s*[a-ząćęłńóśźżµΩ°²³%. ]+$/iu.test(tail) ? '' : tail));
  s = s.replace(/%$/, '').trim();
  // 1 1/2 (liczba mieszana)
  let m = s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (m) {
    const v = parseInt(m[2]) + parseInt(m[3]) / parseInt(m[4]);
    return m[1] ? -v : v;
  }
  // a/b
  m = s.match(/^(-?\s*\d+(?:[.,]\d+)?)\s*\/\s*(-?\d+(?:[.,]\d+)?)$/);
  if (m) {
    const d = parseFloat(m[2].replace(',', '.'));
    if (d === 0) return null;
    return parseFloat(m[1].replace(/\s/g, '').replace(',', '.')) / d;
  }
  // zwykła liczba (spacje jako separatory tysięcy)
  const compact = s.replace(/\s/g, '');
  if (/^-?\d+([.,]\d+)?$/.test(compact) || /^-?[.,]\d+$/.test(compact)) {
    const v = parseFloat(compact.replace(',', '.'));
    return v;
  }
  return null;
}

export function numbersEqual(given: number, expected: number, tolerance?: number): boolean {
  const tol = tolerance ?? Math.max(1e-6, Math.abs(expected) * 1e-9);
  return Math.abs(given - expected) <= tol + 1e-9;
}

/** Odpowiedź ucznia w postaci zależnej od typu zadania. */
export type UserAnswer =
  | { kind: 'number'; text: string }
  | { kind: 'choice'; index: number }
  | { kind: 'order'; order: number[] }
  | { kind: 'match'; pairs: number[] }
  | { kind: 'point'; x: number; y: number }
  | { kind: 'fill'; texts: string[] }
  | { kind: 'error'; index: number }
  | { kind: 'sort'; bins: number[] };

export interface CheckResult { ok: boolean; mistake?: MistakeType; invalid?: string }

/** Klasyfikacja błędu liczbowego – do analizy nauczyciela. */
export function classifyNumericMistake(given: number, expected: number): MistakeType {
  if (expected !== 0 && Math.abs(given + expected) < 1e-9) return 'znak';
  if (expected !== 0 && given !== 0) {
    const ratio = Math.abs(given / expected);
    const lg = Math.log10(ratio);
    if (Math.abs(lg - Math.round(lg)) < 1e-9 && Math.round(lg) !== 0) return 'rzad';
    if (Math.abs(given - expected) / Math.abs(expected) < 0.03) return 'zaokraglenie';
  }
  return 'inny';
}

export function checkAnswer(task: Task, ua: UserAnswer): CheckResult {
  const a = task.answer;
  switch (a.kind) {
    case 'number': {
      if (ua.kind !== 'number') return { ok: false, invalid: T('Brak odpowiedzi', 'No answer') };
      const v = parseNumber(ua.text);
      if (v === null) return { ok: false, invalid: T('Wpisz liczbę, np. 12, -3,5 lub 3/4.', 'Type a number, e.g. 12, -3.5 or 3/4.') };
      if (numbersEqual(v, a.value, a.tolerance)) return { ok: true };
      return { ok: false, mistake: classifyNumericMistake(v, a.value) };
    }
    case 'fill': {
      if (ua.kind !== 'fill') return { ok: false, invalid: T('Brak odpowiedzi', 'No answer') };
      const vals = ua.texts.map(parseNumber);
      if (vals.some((v) => v === null)) return { ok: false, invalid: T('Uzupełnij wszystkie pola liczbami.', 'Fill in all the gaps with numbers.') };
      const ok = vals.every((v, i) => numbersEqual(v as number, a.values[i], a.tolerance));
      if (ok) return { ok: true };
      const firstBad = vals.findIndex((v, i) => !numbersEqual(v as number, a.values[i], a.tolerance));
      return { ok: false, mistake: classifyNumericMistake(vals[firstBad] as number, a.values[firstBad]) };
    }
    case 'choice':
      if (ua.kind !== 'choice' || ua.index < 0) return { ok: false, invalid: T('Wybierz odpowiedź.', 'Choose an answer.') };
      return ua.index === a.correct ? { ok: true } : { ok: false, mistake: 'inny' };
    case 'error':
      if (ua.kind !== 'error' || ua.index < 0) return { ok: false, invalid: T('Wskaż krok z błędem.', 'Point to the step with the mistake.') };
      return ua.index === a.wrong ? { ok: true } : { ok: false, mistake: 'inny' };
    case 'order':
      if (ua.kind !== 'order') return { ok: false, invalid: T('Ułóż elementy.', 'Arrange the items.') };
      return ua.order.every((v, i) => v === a.correct[i]) ? { ok: true } : { ok: false, mistake: 'kolejnosc' };
    case 'match':
      if (ua.kind !== 'match' || ua.pairs.some((p) => p < 0)) return { ok: false, invalid: T('Połącz wszystkie elementy w pary.', 'Match all the items in pairs.') };
      return ua.pairs.every((p, i) => p === a.correct[i]) ? { ok: true } : { ok: false, mistake: 'kolejnosc' };
    case 'sort':
      if (ua.kind !== 'sort' || ua.bins.some((b) => b < 0)) return { ok: false, invalid: T('Przeciągnij wszystkie elementy do pojemników.', 'Drag all the items into the containers.') };
      return ua.bins.every((b, i) => b === a.correct[i]) ? { ok: true } : { ok: false, mistake: 'kolejnosc' };
    case 'point':
      if (ua.kind !== 'point') return { ok: false, invalid: T('Kliknij punkt na wykresie.', 'Click a point on the graph.') };
      if (ua.x === a.x && ua.y === a.y) return { ok: true };
      if (ua.x === -a.x && ua.y === a.y || ua.x === a.x && ua.y === -a.y) return { ok: false, mistake: 'znak' };
      if (ua.x === a.y && ua.y === a.x) return { ok: false, mistake: 'kolejnosc' };
      return { ok: false, mistake: 'inny' };
  }
}

/** Tekstowa postać prawidłowej odpowiedzi (pokazywana dopiero po udzieleniu odpowiedzi). */
export function answerText(task: Task): string {
  const a = task.answer;
  switch (a.kind) {
    case 'number': return a.display;
    case 'fill': {
      let i = 0;
      return a.template.replace(/\{\d+\}/g, () => fmt(a.values[i++], 6));
    }
    case 'choice': return a.options[a.correct];
    case 'error': return T(`Krok ${a.wrong + 1}: ${a.steps[a.wrong]}`, `Step ${a.wrong + 1}: ${a.steps[a.wrong]}`);
    case 'order': return a.correct.map((i) => a.items[i]).join('  →  ');
    case 'match': return a.left.map((l, i) => `${l} ↔ ${a.right[a.correct[i]]}`).join(';  ');
    case 'sort': return a.bins.map((b, bi) => `${b}: ${a.items.filter((_, i) => a.correct[i] === bi).join(', ') || '—'}`).join(' | ');
    case 'point': return `(${a.x}; ${a.y})`.replace(/-/g, '−');
  }
}
