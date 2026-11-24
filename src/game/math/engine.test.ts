import { beforeAll, describe, expect, it } from 'vitest';
import { ALL_CATEGORIES, createTask } from './engine';
import { answerText, checkAnswer, parseNumber, type UserAnswer } from './check';
import type { Difficulty, Task } from '../types';
import { __setLangForTests, type Lang } from '../i18n';

function correctAnswer(t: Task): UserAnswer {
  const a = t.answer;
  switch (a.kind) {
    case 'number': return { kind: 'number', text: String(a.value) };
    case 'fill': return { kind: 'fill', texts: a.values.map(String) };
    case 'choice': return { kind: 'choice', index: a.correct };
    case 'error': return { kind: 'error', index: a.wrong };
    case 'order': return { kind: 'order', order: a.correct };
    case 'match': return { kind: 'match', pairs: a.correct };
    case 'sort': return { kind: 'sort', bins: a.correct };
    case 'point': return { kind: 'point', x: a.x, y: a.y };
  }
}

describe('parseNumber', () => {
  beforeAll(() => __setLangForTests('pl'));
  it('obsługuje różne zapisy', () => {
    expect(parseNumber('3,5')).toBe(3.5);
    expect(parseNumber('−2')).toBe(-2);
    expect(parseNumber('3/4')).toBe(0.75);
    expect(parseNumber('-5/2')).toBe(-2.5);
    expect(parseNumber('1 1/2')).toBe(1.5);
    expect(parseNumber('x = 7')).toBe(7);
    expect(parseNumber('12 cm')).toBe(12);
    expect(parseNumber('1 200')).toBe(1200);
    expect(parseNumber('25%')).toBe(25);
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('1/0')).toBeNull();
  });
});

for (const lang of ['pl', 'en'] as Lang[]) describe(`generatory zadań [${lang}]`, () => {
  beforeAll(() => __setLangForTests(lang));
  for (const cat of ALL_CATEGORIES) {
    for (const d of [1, 2, 3] as Difficulty[]) {
      it(`${cat.id} poziom ${d}`, () => {
        for (let i = 0; i < 300; i++) {
          const t = createTask(cat.id, d, i * 7919 + d);
          expect(t.prompt.length).toBeGreaterThan(5);
          expect(t.prompt).not.toMatch(/NaN|undefined|Infinity/);
          if (lang === 'en') expect(t.prompt + t.steps.join(' ') + t.hints.join(' ') + t.explanation, t.prompt).not.toMatch(/[ąćęłńśźżĄĆĘŁŃŚŹŻ]/);
          expect(t.steps.join(' ')).not.toMatch(/NaN|undefined|Infinity/);
          expect(t.hints.join(' ')).not.toMatch(/NaN|undefined|Infinity/);
          expect(t.steps.length).toBeGreaterThan(0);
          const txt = answerText(t);
          expect(txt).not.toMatch(/NaN|undefined|Infinity/);
          const a = t.answer;
          if (a.kind === 'number') {
            expect(Number.isFinite(a.value)).toBe(true);
            // wyświetlana odpowiedź musi zostać zaakceptowana przez parser
            const shown = a.display.replace(/ /g, ' ');
            expect(checkAnswer(t, { kind: 'number', text: shown }).ok, `${t.id}: ${t.prompt} → ${shown}`).toBe(true);
          }
          if (a.kind === 'fill') a.values.forEach((v) => expect(Number.isFinite(v)).toBe(true));
          if (a.kind === 'choice') {
            expect(new Set(a.options).size).toBe(a.options.length);
            expect(a.options.length).toBeGreaterThanOrEqual(2);
          }
          if (a.kind === 'match') expect(new Set(a.right).size).toBe(a.right.length);
          if (a.kind === 'order') expect(new Set(a.items).size).toBe(a.items.length);
          if (a.kind === 'point') {
            expect(Number.isInteger(a.x) && Number.isInteger(a.y), `${t.id} ${t.prompt}`).toBe(true);
            expect(Math.abs(a.x) <= a.range && Math.abs(a.y) <= a.range).toBe(true);
          }
          expect(checkAnswer(t, correctAnswer(t)).ok, `${t.id}: ${t.prompt}`).toBe(true);
        }
      });
    }
  }
});
