// ===== Generatory zadań – POZIOM A (szkoła podstawowa) =====
import type { CategoryDef, Difficulty, Rng } from '../types';
import { fmt, fp, frac, gcd, lcm, round } from './format';
import { choice, match, num, numDistractors, order, sort, nonZero, type GenOut } from './helpers';
import { getLang, T } from '../i18n';

const OPS = ['+', '−', '×', ':'] as const;
function apply(op: string, a: number, b: number): number | null {
  if (op === '+') return a + b;
  if (op === '−') return a - b;
  if (op === '×') return a * b;
  if (op === ':') return b !== 0 && a % b === 0 ? a / b : null;
  return null;
}

function arith(d: Difficulty, r: Rng): GenOut {
  if (r.chance(0.3)) {
    // wybór prawidłowego działania – gwarancja jednoznaczności
    for (;;) {
      const a = d === 1 ? r.int(6, 30) : d === 2 ? r.int(12, 60) : r.int(40, 150);
      const b = d === 1 ? r.int(2, 9) : d === 2 ? r.int(3, 12) : r.int(4, 15);
      const op = r.pick(OPS);
      const res = apply(op, a, b);
      if (res === null || res < 0) continue;
      const matching = OPS.filter((o) => apply(o, a, b) === res);
      if (matching.length !== 1) continue;
      return {
        prompt: T(`Jakiego znaku działania brakuje?\n${a} ▢ ${b} = ${res}`, `Which operation sign is missing?\n${a} ▢ ${b} = ${res}`),
        answer: { kind: 'choice', options: [...OPS], correct: OPS.indexOf(op) },
        steps: OPS.map((o) => { const v = apply(o, a, b); return `${a} ${o} ${b} = ${v === null ? T('nie dzieli się bez reszty', 'does not divide evenly') : fmt(v)}`; }),
        hints: [T('Sprawdź po kolei każde z czterech działań.', 'Check each of the four operations in turn.'), T(`Porównaj wynik ${res} z liczbami ${a} i ${b} – jest większy czy mniejszy?`, `Compare the result ${res} with the numbers ${a} and ${b} – is it larger or smaller?`)],
        explanation: T(`Tylko ${a} ${op} ${b} daje ${res}.`, `Only ${a} ${op} ${b} gives ${res}.`),
      };
    }
  }
  if (d === 1) {
    const a = r.int(15, 95), b = r.int(5, 60);
    if (r.chance(0.5) || b > a) {
      return { prompt: T(`Oblicz: ${a} + ${b}`, `Calculate: ${a} + ${b}`), answer: num(a + b), steps: [`${a} + ${b} = ${a + b}`, T(`Dziesiątki: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${(Math.floor(a / 10) + Math.floor(b / 10)) * 10}, jedności: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}`, `Tens: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${(Math.floor(a / 10) + Math.floor(b / 10)) * 10}, ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}`)],
        hints: [T('Dodaj osobno dziesiątki i jedności.', 'Add the tens and the ones separately.'), T(`Dziesiątki: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}`, `Tens: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}`)], explanation: `${a} + ${b} = ${a + b}` };
    }
    return { prompt: T(`Oblicz: ${a} − ${b}`, `Calculate: ${a} − ${b}`), answer: num(a - b), steps: [`${a} − ${Math.floor(b / 10) * 10} = ${a - Math.floor(b / 10) * 10}`, `${a - Math.floor(b / 10) * 10} − ${b % 10} = ${a - b}`],
      hints: [T('Odejmij najpierw dziesiątki, potem jedności.', 'Subtract the tens first, then the ones.'), `${a} − ${Math.floor(b / 10) * 10} = ${a - Math.floor(b / 10) * 10}`], explanation: `${a} − ${b} = ${a - b}` };
  }
  if (d === 2) {
    const a = r.int(3, 12), b = r.int(4, 12);
    if (r.chance(0.5)) return { prompt: T(`Oblicz: ${a} × ${b}`, `Calculate: ${a} × ${b}`), answer: num(a * b), steps: [`${a} × ${b} = ${a * b}`], hints: [T('Skorzystaj z tabliczki mnożenia.', 'Use the multiplication table.'), T(`${a} × ${b} to ${b} razy dodane ${a}.`, `${a} × ${b} means ${a} added ${b} times.`)], explanation: `${a} × ${b} = ${a * b}` };
    return { prompt: T(`Oblicz: ${a * b} : ${a}`, `Calculate: ${a * b} : ${a}`), answer: num(b), steps: [T(`Szukamy liczby, która pomnożona przez ${a} da ${a * b}.`, `We look for the number which multiplied by ${a} gives ${a * b}.`), T(`${a} × ${b} = ${a * b}, więc ${a * b} : ${a} = ${b}`, `${a} × ${b} = ${a * b}, so ${a * b} : ${a} = ${b}`)], hints: [T('Dzielenie to działanie odwrotne do mnożenia.', 'Division is the inverse of multiplication.'), T(`Ile razy ${a} mieści się w ${a * b}?`, `How many times does ${a} fit into ${a * b}?`)], explanation: `${a * b} : ${a} = ${b}, bo ${a} × ${b} = ${a * b}.` };
  }
  const v = r.int(0, 2);
  if (v === 0) {
    const a = r.int(102, 489), b = r.int(3, 9);
    const h = Math.floor(a / 100) * 100, t = Math.floor((a % 100) / 10) * 10, u = a % 10;
    return { prompt: T(`Oblicz: ${a} × ${b}`, `Calculate: ${a} × ${b}`), answer: num(a * b), steps: [T(`Rozkładamy: ${a} = ${h} + ${t} + ${u}`, `Split it up: ${a} = ${h} + ${t} + ${u}`), `${h}×${b} + ${t}×${b} + ${u}×${b} = ${h * b} + ${t * b} + ${u * b}`, `= ${a * b}`],
      hints: [T('Rozłóż liczbę na setki, dziesiątki i jedności.', 'Split the number into hundreds, tens and ones.'), `${h} × ${b} = ${h * b}`], explanation: `${a} × ${b} = ${a * b}` };
  }
  if (v === 1) {
    const b = r.int(3, 9), q = r.int(21, 160), a = b * q;
    return { prompt: T(`Oblicz: ${a} : ${b}`, `Calculate: ${a} : ${b}`), answer: num(q), steps: [T(`Sprawdzamy: ${b} × ${q} = ${a}`, `Check: ${b} × ${q} = ${a}`), `${a} : ${b} = ${q}`], hints: [T('Dziel pisemnie lub rozłóż dzielną na wygodne części.', 'Use long division or split the dividend into convenient parts.'), `${b} × ${Math.floor(q / 10) * 10} = ${b * Math.floor(q / 10) * 10}`], explanation: `${a} : ${b} = ${q}` };
  }
  const a = r.int(1200, 9800), b = r.int(150, 990);
  return { prompt: T(`Oblicz: ${a} − ${b}`, `Calculate: ${a} − ${b}`), answer: num(a - b), steps: [`${a} − ${b} = ${a - b}`, T('Odejmowanie pisemne: pamiętaj o „pożyczaniu” z wyższego rzędu.', 'Column subtraction: remember to “borrow” from the next place value.')], hints: [T('Odejmuj pisemnie, zaczynając od jedności.', 'Subtract in columns, starting from the ones.'), T(`Sprawdź wynik dodawaniem: wynik + ${b} = ${a}`, `Check by adding: result + ${b} = ${a}`)], explanation: `${a} − ${b} = ${a - b}` };
}

function orderOps(d: Difficulty, r: Rng): GenOut {
  const v = r.int(0, 3);
  if (v === 0) {
    // ułóż działania w kolejności
    const a = r.int(2, 20), b = r.int(2, 9), c = r.int(6, 15), e = r.int(1, 5);
    const res = a + b * (c - e);
    return {
      prompt: T(`W jakiej kolejności wykonasz działania w wyrażeniu\n${a} + ${b} × (${c} − ${e}) ?`, `In what order will you do the operations in\n${a} + ${b} × (${c} − ${e}) ?`),
      answer: order(r, [T(`Nawias: ${c} − ${e} = ${c - e}`, `Brackets: ${c} − ${e} = ${c - e}`), T(`Mnożenie: ${b} × ${c - e} = ${b * (c - e)}`, `Multiplication: ${b} × ${c - e} = ${b * (c - e)}`), T(`Dodawanie: ${a} + ${b * (c - e)} = ${res}`, `Addition: ${a} + ${b * (c - e)} = ${res}`)], T('Ułóż kroki od pierwszego do ostatniego', 'Arrange the steps from first to last')),
      steps: [T(`1) nawias: ${c - e}`, `1) brackets: ${c - e}`), T(`2) mnożenie: ${b * (c - e)}`, `2) multiplication: ${b * (c - e)}`), T(`3) dodawanie: ${res}`, `3) addition: ${res}`)],
      hints: [T('Kolejność: nawiasy → mnożenie i dzielenie → dodawanie i odejmowanie.', 'Order: brackets → multiplication and division → addition and subtraction.'), T('Zacznij od działania w nawiasie.', 'Start with the operation in brackets.')],
      explanation: T('Najpierw nawiasy, potem mnożenie i dzielenie, na końcu dodawanie i odejmowanie.', 'First brackets, then multiplication and division, finally addition and subtraction.'),
    };
  }
  if (v === 1) {
    // rozpoznaj błędne obliczenie
    const a = r.int(2, 12), b = r.int(2, 9), c = r.int(2, 9);
    const good = a + b * c, bad = (a + b) * c;
    return {
      prompt: T(`Czarodziej obliczył wartość wyrażenia ${a} + ${b} × ${c}. W którym kroku popełnił błąd?`, `A wizard calculated the value of ${a} + ${b} × ${c}. In which step did he make a mistake?`),
      answer: { kind: 'error', steps: [`${a} + ${b} × ${c}`, `= ${a + b} × ${c}`, `= ${bad}`], wrong: 1 },
      steps: [T(`Mnożenie przed dodawaniem: ${b} × ${c} = ${b * c}`, `Multiplication before addition: ${b} × ${c} = ${b * c}`), `${a} + ${b * c} = ${good}`],
      hints: [T('Które działanie trzeba wykonać jako pierwsze?', 'Which operation must be done first?'), T('Mnożenie ma pierwszeństwo przed dodawaniem.', 'Multiplication comes before addition.')],
      explanation: T(`Czarodziej dodał przed mnożeniem. Poprawnie: ${a} + ${b * c} = ${good}.`, `The wizard added before multiplying. Correct: ${a} + ${b * c} = ${good}.`),
    };
  }
  if (d === 1) {
    const a = r.int(2, 20), b = r.int(2, 9), c = r.int(2, 9);
    return { prompt: T(`Oblicz: ${a} + ${b} × ${c}`, `Calculate: ${a} + ${b} × ${c}`), answer: num(a + b * c), steps: [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${a + b * c}`], hints: [T('Mnożenie wykonujemy przed dodawaniem.', 'We multiply before we add.'), `${b} × ${c} = ${b * c}`], explanation: T(`Najpierw mnożenie: ${a} + ${b * c} = ${a + b * c}.`, `Multiplication first: ${a} + ${b * c} = ${a + b * c}.`) };
  }
  if (d === 2) {
    const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 8), q = r.int(2, 6), e = c * q;
    const res = (a + b) * c - e / c;
    return { prompt: T(`Oblicz: (${a} + ${b}) × ${c} − ${e} : ${c}`, `Calculate: (${a} + ${b}) × ${c} − ${e} : ${c}`), answer: num(res), steps: [T(`Nawias: ${a} + ${b} = ${a + b}`, `Brackets: ${a} + ${b} = ${a + b}`), T(`Mnożenie: ${a + b} × ${c} = ${(a + b) * c}`, `Multiplication: ${a + b} × ${c} = ${(a + b) * c}`), T(`Dzielenie: ${e} : ${c} = ${q}`, `Division: ${e} : ${c} = ${q}`), T(`Odejmowanie: ${(a + b) * c} − ${q} = ${res}`, `Subtraction: ${(a + b) * c} − ${q} = ${res}`)], hints: [T('Najpierw nawias, potem mnożenie i dzielenie, na końcu odejmowanie.', 'First brackets, then multiplication and division, finally subtraction.'), `(${a} + ${b}) = ${a + b}`], explanation: T(`Wynik: ${res}.`, `Result: ${res}.`) };
  }
  const a = r.int(2, 6), b = r.int(2, 5), c = r.int(10, 30), e = r.int(2, 9);
  const res = a * a * b - (c - e) + 2 * e;
  return { prompt: T(`Oblicz: ${a}² × ${b} − (${c} − ${e}) + 2 × ${e}`, `Calculate: ${a}² × ${b} − (${c} − ${e}) + 2 × ${e}`), answer: num(res), steps: [T(`Potęga: ${a}² = ${a * a}`, `Power: ${a}² = ${a * a}`), T(`Nawias: ${c} − ${e} = ${c - e}`, `Brackets: ${c} − ${e} = ${c - e}`), T(`Mnożenia: ${a * a} × ${b} = ${a * a * b}, 2 × ${e} = ${2 * e}`, `Multiplications: ${a * a} × ${b} = ${a * a * b}, 2 × ${e} = ${2 * e}`), `${a * a * b} − ${c - e} + ${2 * e} = ${res}`], hints: [T('Kolejność: potęgi i nawiasy → mnożenie → dodawanie i odejmowanie od lewej.', 'Order: powers and brackets → multiplication → addition and subtraction from left to right.'), `${a}² = ${a * a}`], explanation: T(`Wynik: ${fmt(res)}.`, `Result: ${fmt(res)}.`) };
}

function integers(d: Difficulty, r: Rng): GenOut {
  if (r.chance(0.25)) {
    const nums = new Set<number>();
    while (nums.size < 5) nums.add(r.int(-15, 15));
    const sorted = [...nums].sort((x, y) => x - y).map((x) => fmt(x));
    return { prompt: T('Ułóż liczby od najmniejszej do największej.', 'Arrange the numbers from smallest to largest.'), answer: order(r, sorted, T('Od najmniejszej do największej', 'From smallest to largest')), steps: [sorted.join(' < ')], hints: [T('Liczby ujemne są mniejsze od zera i od dodatnich.', 'Negative numbers are smaller than zero and than positive numbers.'), T('Im dalej od zera jest liczba ujemna, tym jest mniejsza (−10 < −2).', 'The further a negative number is from zero, the smaller it is (−10 < −2).')], explanation: T('Na osi liczbowej liczby rosną od lewej do prawej.', 'On the number line numbers increase from left to right.') };
  }
  if (d === 1) {
    const a = r.int(-20, -1), b = r.int(1, 25);
    return { prompt: T(`Oblicz: ${fmt(a)} + ${b}`, `Calculate: ${fmt(a)} + ${b}`), answer: num(a + b), steps: [T(`Na osi liczbowej startujemy w ${fmt(a)} i idziemy ${b} kroków w prawo.`, `On the number line we start at ${fmt(a)} and move ${b} steps to the right.`), `${fmt(a)} + ${b} = ${fmt(a + b)}`], hints: [T('Wyobraź sobie oś liczbową lub termometr.', 'Imagine a number line or a thermometer.'), T(`Ile brakuje od ${fmt(a)} do zera? ${-a}.`, `How far is ${fmt(a)} from zero? ${-a}.`)], explanation: `${fmt(a)} + ${b} = ${fmt(a + b)}` };
  }
  if (d === 2) {
    const a = nonZero(r, -12, 12), b = nonZero(r, -9, 9);
    if (r.chance(0.5)) return { prompt: T(`Oblicz: ${fp(a)} × ${fp(b)}`, `Calculate: ${fp(a)} × ${fp(b)}`), answer: num(a * b), steps: [`|${fmt(a)}| × |${fmt(b)}| = ${Math.abs(a * b)}`, T(`Znak: ${(a < 0) !== (b < 0) ? 'różne znaki → minus' : 'te same znaki → plus'}`, `Sign: ${(a < 0) !== (b < 0) ? T('różne znaki → minus', 'different signs → minus') : T('te same znaki → plus', 'same signs → plus')}`), T(`Wynik: ${fmt(a * b)}`, `Result: ${fmt(a * b)}`)], hints: [T('Iloczyn liczb o różnych znakach jest ujemny, o takich samych – dodatni.', 'The product of numbers with different signs is negative, with the same signs – positive.'), `|${fmt(a)}| × |${fmt(b)}| = ${Math.abs(a * b)}`], explanation: `${fp(a)} × ${fp(b)} = ${fmt(a * b)}` };
    return { prompt: T(`Oblicz: ${fp(a * b)} : ${fp(b)}`, `Calculate: ${fp(a * b)} : ${fp(b)}`), answer: num(a), steps: [`|${fmt(a * b)}| : |${fmt(b)}| = ${Math.abs(a)}`, T(`Znak ilorazu: ${(a * b < 0) !== (b < 0) ? 'minus' : 'plus'}`, `Sign of the quotient: ${(a * b < 0) !== (b < 0) ? 'minus' : 'plus'}`), T(`Wynik: ${fmt(a)}`, `Result: ${fmt(a)}`)], hints: [T('Zasada znaków przy dzieleniu jest taka sama jak przy mnożeniu.', 'The sign rule for division is the same as for multiplication.'), `|${fmt(a * b)}| : |${fmt(b)}| = ${Math.abs(a)}`], explanation: `${fp(a * b)} : ${fp(b)} = ${fmt(a)}` };
  }
  const a = r.int(-9, -2), b = r.int(2, 8), c = r.int(-15, 15);
  const res = a * b - c;
  return { prompt: T(`Oblicz: ${fp(a)} × ${b} − ${fp(c)}`, `Calculate: ${fp(a)} × ${b} − ${fp(c)}`), answer: num(res), steps: [`${fp(a)} × ${b} = ${fmt(a * b)}`, `${fmt(a * b)} − ${fp(c)} = ${fmt(a * b)} ${c < 0 ? '+ ' + fmt(-c) : '− ' + fmt(c)} = ${fmt(res)}`], hints: [T('Najpierw mnożenie. Odejmowanie liczby ujemnej to dodawanie liczby przeciwnej.', 'Multiplication first. Subtracting a negative number means adding its opposite.'), `${fp(a)} × ${b} = ${fmt(a * b)}`], explanation: T(`Wynik: ${fmt(res)}.`, `Result: ${fmt(res)}.`) };
}

function fractions(d: Difficulty, r: Rng): GenOut {
  const v = r.int(0, 3);
  if (v === 0) {
    const den = r.pick([2, 3, 4, 5, 6, 8, 10]);
    const n = r.int(1, den - 1);
    const k = r.int(2, 5);
    return { prompt: T('Uzupełnij, aby ułamki były równe (rozszerzanie ułamka).', 'Fill in the gap so the fractions are equal (expanding a fraction).'), answer: { kind: 'fill', template: `${n}/${den} = {0}/${den * k}`, values: [n * k] }, steps: [T(`Mianownik pomnożono przez ${k} (${den} × ${k} = ${den * k}).`, `The denominator was multiplied by ${k} (${den} × ${k} = ${den * k}).`), T(`Licznik też mnożymy przez ${k}: ${n} × ${k} = ${n * k}.`, `We multiply the numerator by ${k} too: ${n} × ${k} = ${n * k}.`)], hints: [T('Rozszerzając ułamek, mnożymy licznik i mianownik przez tę samą liczbę.', 'When expanding a fraction, multiply the numerator and the denominator by the same number.'), `${den * k} : ${den} = ${k}`], explanation: `${n}/${den} = ${n * k}/${den * k}`, visual: { type: 'fractionBar', num: n, den } };
  }
  if (v === 1 && d <= 2) {
    const pairs: [string, string][] = r.shuffle([['1/2', '0,5'], ['1/4', '0,25'], ['3/4', '0,75'], ['1/5', '0,2'], ['2/5', '0,4'], ['1/10', '0,1'], ['3/10', '0,3'], ['1/8', '0,125']] as [string, string][]).slice(0, 4);
    return { prompt: T('Połącz w pary ułamki zwykłe z równymi im ułamkami dziesiętnymi.', 'Match the common fractions with the equal decimal fractions.'), answer: match(r, pairs), steps: pairs.map(([a, b]) => `${a} = ${b}`), hints: [T('Podziel licznik przez mianownik.', 'Divide the numerator by the denominator.'), T(`Np. ${pairs[0][0]} = ${pairs[0][1]}`, `E.g. ${pairs[0][0]} = ${pairs[0][1]}`)], explanation: T('Ułamek zwykły to iloraz licznika przez mianownik.', 'A fraction is the quotient of the numerator and the denominator.') };
  }
  if (d === 1) {
    const den = r.pick([5, 6, 7, 8, 9, 10, 12]);
    const a = r.int(1, den - 2), b = r.int(1, den - 1 - a);
    return { prompt: T(`Oblicz: ${a}/${den} + ${b}/${den}\n(możesz wpisać ułamek, np. 3/4)`, `Calculate: ${a}/${den} + ${b}/${den}\n(you can type a fraction, e.g. 3/4)`), answer: num((a + b) / den, { display: frac(a + b, den) }), steps: [T(`Mianowniki są równe – dodajemy liczniki: ${a} + ${b} = ${a + b}`, `The denominators are equal – add the numerators: ${a} + ${b} = ${a + b}`), T(`Wynik: ${a + b}/${den}${gcd(a + b, den) > 1 ? ' = ' + frac(a + b, den) : ''}`, `Result: ${a + b}/${den}${gcd(a + b, den) > 1 ? ' = ' + frac(a + b, den) : ''}`)], hints: [T('Przy równych mianownikach dodajemy tylko liczniki.', 'With equal denominators we add only the numerators.'), `${a} + ${b} = ${a + b}`], explanation: `${a}/${den} + ${b}/${den} = ${frac(a + b, den)}` };
  }
  if (d === 2) {
    const d1 = r.pick([2, 3, 4, 5, 6]), d2 = r.pick([3, 4, 6, 8, 10].filter((x) => x !== d1));
    const n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
    const L = lcm(d1, d2), N = n1 * (L / d1) + n2 * (L / d2);
    return { prompt: T(`Oblicz: ${n1}/${d1} + ${n2}/${d2}\n(wpisz ułamek, np. 7/12)`, `Calculate: ${n1}/${d1} + ${n2}/${d2}\n(type a fraction, e.g. 7/12)`), answer: num(N / L, { display: frac(N, L) }), steps: [T(`Wspólny mianownik: NWW(${d1}, ${d2}) = ${L}`, `Common denominator: LCM(${d1}, ${d2}) = ${L}`), `${n1}/${d1} = ${n1 * (L / d1)}/${L}, ${n2}/${d2} = ${n2 * (L / d2)}/${L}`, `${n1 * (L / d1)}/${L} + ${n2 * (L / d2)}/${L} = ${N}/${L}${gcd(N, L) > 1 ? ' = ' + frac(N, L) : ''}`], hints: [T('Sprowadź ułamki do wspólnego mianownika.', 'Bring the fractions to a common denominator.'), T(`Wspólny mianownik to ${L}.`, `The common denominator is ${L}.`)], explanation: T(`Wynik: ${frac(N, L)}`, `Result: ${frac(N, L)}`) };
  }
  if (r.chance(0.5)) {
    const a = r.int(1, 5), b = r.int(2, 7), c = r.int(1, 5), e = r.int(2, 7);
    return { prompt: T(`Oblicz: ${a}/${b} × ${c}/${e}`, `Calculate: ${a}/${b} × ${c}/${e}`), answer: num((a * c) / (b * e), { display: frac(a * c, b * e) }), steps: [T(`Mnożymy liczniki: ${a} × ${c} = ${a * c}`, `Multiply the numerators: ${a} × ${c} = ${a * c}`), T(`Mnożymy mianowniki: ${b} × ${e} = ${b * e}`, `Multiply the denominators: ${b} × ${e} = ${b * e}`), T(`Wynik: ${a * c}/${b * e}${gcd(a * c, b * e) > 1 ? ' = ' + frac(a * c, b * e) : ''}`, `Result: ${a * c}/${b * e}${gcd(a * c, b * e) > 1 ? ' = ' + frac(a * c, b * e) : ''}`)], hints: [T('Licznik razy licznik, mianownik razy mianownik.', 'Numerator times numerator, denominator times denominator.'), `${a} × ${c} = ${a * c}`], explanation: `${a}/${b} × ${c}/${e} = ${frac(a * c, b * e)}` };
  }
  const a = r.int(1, 5), b = r.int(2, 7), c = r.int(1, 5), e = r.int(2, 7);
  return { prompt: T(`Oblicz: ${a}/${b} : ${c}/${e}`, `Calculate: ${a}/${b} : ${c}/${e}`), answer: num((a * e) / (b * c), { display: frac(a * e, b * c) }), steps: [T(`Dzielenie zamieniamy na mnożenie przez odwrotność: ${a}/${b} × ${e}/${c}`, `Replace division by multiplication by the reciprocal: ${a}/${b} × ${e}/${c}`), `= ${a * e}/${b * c}${gcd(a * e, b * c) > 1 ? ' = ' + frac(a * e, b * c) : ''}`], hints: [T('Dzielenie przez ułamek = mnożenie przez jego odwrotność.', 'Dividing by a fraction = multiplying by its reciprocal.'), T(`Odwrotność ${c}/${e} to ${e}/${c}.`, `The reciprocal of ${c}/${e} is ${e}/${c}.`)], explanation: T(`Wynik: ${frac(a * e, b * c)}`, `Result: ${frac(a * e, b * c)}`) };
}

function decimals(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(11, 99) / 10, b = r.int(11, 99) / 10;
    return { prompt: T(`Oblicz: ${fmt(a)} + ${fmt(b)}`, `Calculate: ${fmt(a)} + ${fmt(b)}`), answer: num(round(a + b, 2)), steps: [T(`Podpisujemy przecinek pod przecinkiem.`, `Line up the decimal points.`), `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`], hints: [T('Dodawaj części dziesiąte do dziesiątych, całości do całości.', 'Add tenths to tenths and wholes to wholes.'), T(`Całości: ${Math.floor(a)} + ${Math.floor(b)}`, `Wholes: ${Math.floor(a)} + ${Math.floor(b)}`)], explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}` };
  }
  if (d === 2) {
    const a = r.int(101, 999) / 100, p = r.pick([10, 100, 1000]);
    if (r.chance(0.5)) return { prompt: T(`Oblicz: ${fmt(a)} × ${p}`, `Calculate: ${fmt(a)} × ${p}`), answer: num(round(a * p, 2)), steps: [T(`Mnożąc przez ${p}, przesuwamy przecinek o ${String(p).length - 1} miejsc w prawo.`, `Multiplying by ${p} moves the decimal point ${String(p).length - 1} places to the right.`), `${fmt(a)} × ${p} = ${fmt(a * p)}`], hints: [T('Ile zer ma mnożnik?', 'How many zeros does the multiplier have?'), T(`${p} ma ${String(p).length - 1} zer(a).`, `${p} has ${String(p).length - 1} zero(s).`)], explanation: `${fmt(a)} × ${p} = ${fmt(a * p)}` };
    return { prompt: T(`Oblicz: ${fmt(a)} : ${p}`, `Calculate: ${fmt(a)} : ${p}`), answer: num(round(a / p, 6)), steps: [T(`Dzieląc przez ${p}, przesuwamy przecinek o ${String(p).length - 1} miejsc w lewo.`, `Dividing by ${p} moves the decimal point ${String(p).length - 1} places to the left.`), `${fmt(a)} : ${p} = ${fmt(a / p, 6)}`], hints: [T('Dzielenie przez 10, 100, 1000 przesuwa przecinek w lewo.', 'Dividing by 10, 100, 1000 moves the decimal point to the left.'), T(`${p} ma ${String(p).length - 1} zer(a).`, `${p} has ${String(p).length - 1} zero(s).`)], explanation: `${fmt(a)} : ${p} = ${fmt(a / p, 6)}` };
  }
  const a = r.int(12, 95) / 10, b = r.int(2, 9);
  if (r.chance(0.5)) return { prompt: T(`Oblicz: ${fmt(a)} × ${b}`, `Calculate: ${fmt(a)} × ${b}`), answer: num(round(a * b, 2)), steps: [`${fmt(a * 10)} × ${b} = ${fmt(a * 10 * b)}`, T(`Wynik ma 1 miejsce po przecinku: ${fmt(a * b)}`, `The result has 1 decimal place: ${fmt(a * b)}`)], hints: [T('Pomnóż jak liczby naturalne, potem wstaw przecinek.', 'Multiply as whole numbers, then put the decimal point back.'), `${fmt(a * 10)} × ${b} = ${fmt(round(a * 10 * b))}`], explanation: `${fmt(a)} × ${b} = ${fmt(a * b)}` };
  const q = r.int(11, 99) / 10, c = round(q * b, 2);
  return { prompt: T(`Oblicz: ${fmt(c)} : ${b}`, `Calculate: ${fmt(c)} : ${b}`), answer: num(q), steps: [T(`${fmt(c)} : ${b} – dzielimy jak liczby naturalne, przecinek zostaje w tym samym miejscu.`, `${fmt(c)} : ${b} – divide as whole numbers; the decimal point stays in the same place.`), `= ${fmt(q)}`], hints: [T('Sprawdź mnożeniem: wynik × ', 'Check by multiplying: result × ') + b + ' = ' + fmt(c), `${fmt(c * 10)} : ${b} = ${fmt(q * 10)}`], explanation: `${fmt(c)} : ${b} = ${fmt(q)}` };
}

function percent(d: Difficulty, r: Rng): GenOut {
  if (r.chance(0.2)) {
    const pairs: [string, string][] = r.shuffle([['50%', '1/2'], ['25%', '1/4'], ['10%', '1/10'], ['20%', '1/5'], ['75%', '3/4'], ['1%', '1/100']] as [string, string][]).slice(0, 4);
    return { prompt: T('Połącz procenty z odpowiadającymi im ułamkami.', 'Match the percentages with the corresponding fractions.'), answer: match(r, pairs), steps: pairs.map((p) => `${p[0]} = ${p[1]}`), hints: [T('Procent to setna część: p% = p/100.', 'A percent is one hundredth: p% = p/100.'), T(`Np. ${pairs[0][0]} = ${pairs[0][0].replace('%', '')}/100`, `E.g. ${pairs[0][0]} = ${pairs[0][0].replace('%', '')}/100`)], explanation: T('1% to 1/100 całości.', '1% is 1/100 of the whole.') };
  }
  if (d === 1) {
    const p = r.pick([10, 20, 25, 50, 75]), base = r.pick([20, 40, 60, 80, 100, 120, 200]);
    const res = (p * base) / 100;
    return { prompt: T(`Ile to jest ${p}% z ${base}?`, `What is ${p}% of ${base}?`), answer: num(res), steps: [`${p}% = ${p}/100`, `${p}/100 × ${base} = ${fmt(res)}`], hints: [T(`${p}% to ${frac(p, 100)} całości.`, `${p}% is ${frac(p, 100)} of the whole.`), `${base} × ${p} : 100`], explanation: T(`${p}% z ${base} = ${fmt(res)}`, `${p}% of ${base} = ${fmt(res)}`) };
  }
  if (d === 2) {
    const base = r.pick([20, 25, 40, 50, 80, 200]), p = r.pick([5, 10, 15, 20, 30, 40, 60]);
    const part = (p * base) / 100;
    if (!Number.isInteger(part)) return percent(1, r);
    return { prompt: T(`Jakim procentem liczby ${base} jest liczba ${part}?`, `What percentage of ${base} is ${part}?`), answer: num(p, { unit: '%' }), steps: [`${part}/${base} = ${fmt(part / base)}`, `${fmt(part / base)} × 100% = ${p}%`], hints: [T('Podziel część przez całość i pomnóż przez 100%.', 'Divide the part by the whole and multiply by 100%.'), `${part} : ${base} = ${fmt(part / base)}`], explanation: T(`${part} to ${p}% liczby ${base}.`, `${part} is ${p}% of ${base}.`) };
  }
  const price = r.pick([80, 120, 150, 200, 240, 300, 450]), p = r.pick([10, 20, 25, 30, 40]);
  const up = r.chance(0.5);
  const res = up ? price * (1 + p / 100) : price * (1 - p / 100);
  return { prompt: T(`Magiczna peleryna kosztowała ${price} kryształów. Cenę ${up ? 'podniesiono' : 'obniżono'} o ${p}%. Ile kosztuje teraz?`, `A magic cloak cost ${price} crystals. Its price was ${up ? 'increased' : 'decreased'} by ${p}%. How much does it cost now?`), answer: num(round(res, 2), { unit: T('kryształów', 'crystals') }), steps: [T(`${p}% z ${price} = ${fmt((p * price) / 100)}`, `${p}% of ${price} = ${fmt((p * price) / 100)}`), `${price} ${up ? '+' : '−'} ${fmt((p * price) / 100)} = ${fmt(res)}`], hints: [T(`Oblicz najpierw ${p}% ceny.`, `First calculate ${p}% of the price.`), T(`${p}% z ${price} = ${fmt((p * price) / 100)}`, `${p}% of ${price} = ${fmt((p * price) / 100)}`)], explanation: T(`Nowa cena: ${fmt(res)}.`, `New price: ${fmt(res)}.`) };
}

function proportion(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const per = r.int(2, 9), n = r.int(2, 6), m = r.int(3, 9);
    return { prompt: T(`${n} mikstury kosztują ${per * n} kryształów. Ile kosztuje ${m} takich mikstur?`, `${n} potions cost ${per * n} crystals. How much do ${m} such potions cost?`), answer: num(per * m), steps: [T(`1 mikstura: ${per * n} : ${n} = ${per}`, `1 potion: ${per * n} : ${n} = ${per}`), T(`${m} mikstur: ${m} × ${per} = ${per * m}`, `${m} potions: ${m} × ${per} = ${per * m}`)], hints: [T('Oblicz cenę jednej mikstury.', 'Calculate the price of one potion.'), `${per * n} : ${n} = ${per}`], explanation: T(`${m} mikstur kosztuje ${per * m} kryształów.`, `${m} potions cost ${per * m} crystals.`) };
  }
  if (d === 2) {
    const a = r.int(2, 9), k = r.int(2, 6), c = r.int(2, 9);
    // x : a = (c*k) : (... ) -> x/a = b/c  with b = c*k? choose x = a*k, b = c*k
    return { prompt: T(`Rozwiąż proporcję:\nx : ${a} = ${c * k} : ${c}`, `Solve the proportion:\nx : ${a} = ${c * k} : ${c}`), answer: num(a * k), steps: [T(`Iloczyn wyrazów skrajnych = iloczyn wyrazów środkowych: x · ${c} = ${a} · ${c * k}`, `Product of the extremes = product of the means: x · ${c} = ${a} · ${c * k}`), `x = ${a * c * k} : ${c} = ${a * k}`], hints: [T('W proporcji a : b = c : d zachodzi a·d = b·c.', 'In the proportion a : b = c : d we have a·d = b·c.'), `x · ${c} = ${a * c * k}`], explanation: `x = ${a * k}` };
  }
  const scale = r.pick([10000, 20000, 25000, 50000, 100000]), cm = r.int(2, 12);
  const km = (scale * cm) / 100000;
  return { prompt: T(`Mapa Krainy ma skalę 1 : ${fmt(scale)}. Odległość na mapie wynosi ${cm} cm. Ile to kilometrów w terenie?`, `The Realm map has a scale of 1 : ${fmt(scale)}. The distance on the map is ${cm} cm. How many kilometres is that in reality?`), answer: num(km, { unit: 'km' }), steps: [`${cm} cm × ${fmt(scale)} = ${fmt(cm * scale)} cm`, `${fmt(cm * scale)} cm = ${fmt(km)} km (1 km = 100 000 cm)`], hints: [T('1 cm na mapie to ', '1 cm on the map is ') + fmt(scale) + T(' cm w terenie.', ' cm in reality.'), '1 km = 100 000 cm'], explanation: T(`W terenie: ${fmt(km)} km.`, `In reality: ${fmt(km)} km.`) };
}

function units(d: Difficulty, r: Rng): GenOut {
  if (r.chance(0.35)) {
    const pool: [string, string][] = d === 1
      ? [['1 m', '100 cm'], ['1 kg', '1000 g'], ['1 h', '60 min'], ['1 km', '1000 m'], ['1 cm', '10 mm'], ['1 min', '60 s']]
      : [['2,5 m', '250 cm'], ['1,2 kg', '1200 g'], ['1,5 h', '90 min'], ['3 l', '3000 ml'], ['0,4 km', '400 m'], ['1 dm³', '1 l']];
    const pairs = r.shuffle(pool).slice(0, 4);
    return { prompt: T('Połącz w pary równe wielkości.', 'Match pairs of equal quantities.'), answer: match(r, pairs), steps: pairs.map((p) => `${p[0]} = ${p[1]}`), hints: [T('Przypomnij sobie przeliczniki: 1 m = 100 cm, 1 kg = 1000 g, 1 h = 60 min.', 'Remember the conversions: 1 m = 100 cm, 1 kg = 1000 g, 1 h = 60 min.'), `${pairs[0][0]} = ${pairs[0][1]}`], explanation: T('Zamiana jednostek to mnożenie lub dzielenie przez przelicznik.', 'Converting units means multiplying or dividing by the conversion factor.') };
  }
  const conv: { from: string; to: string; f: number }[] = d === 1
    ? [{ from: 'm', to: 'cm', f: 100 }, { from: 'kg', to: 'g', f: 1000 }, { from: 'h', to: 'min', f: 60 }, { from: 'km', to: 'm', f: 1000 }]
    : d === 2 ? [{ from: 'cm', to: 'm', f: 0.01 }, { from: 'g', to: 'kg', f: 0.001 }, { from: 'min', to: 'h', f: 1 / 60 }, { from: 'ml', to: 'l', f: 0.001 }]
      : [{ from: 'm²', to: 'cm²', f: 10000 }, { from: 'dm³', to: 'cm³', f: 1000 }, { from: 'l', to: 'cm³', f: 1000 }, { from: 'ha', to: 'm²', f: 10000 }];
  const c = r.pick(conv);
  let val: number;
  if (c.to === 'h') val = r.pick([30, 90, 120, 150, 45, 15]);
  else if (c.f < 1) val = r.int(5, 95) * 10;
  else val = d === 1 ? r.int(2, 15) : r.int(2, 30) / 2;
  const res = round(val * c.f, 6);
  return { prompt: T(`Zamień: ${fmt(val)} ${c.from} = ? ${c.to}`, `Convert: ${fmt(val)} ${c.from} = ? ${c.to}`), answer: num(res, { unit: c.to, tol: c.to === 'h' ? 0.001 : undefined }), steps: c.to === 'h' ? ['1 h = 60 min', `${fmt(val)} min : 60 = ${fmt(res)} h`] : [`1 ${c.from} = ${fmt(c.f, 5)} ${c.to}`, `${fmt(val)} × ${fmt(c.f, 5)} = ${fmt(res)} ${c.to}`], hints: [T(`Ile ${c.to} ma 1 ${c.from}?`, `How many ${c.to} are in 1 ${c.from}?`), c.to === 'h' ? T('1 h = 60 min, więc dzielimy przez 60.', '1 h = 60 min, so we divide by 60.') : `1 ${c.from} = ${fmt(c.f, 5)} ${c.to}`], explanation: `${fmt(val)} ${c.from} = ${fmt(res)} ${c.to}` };
}

function areaPerimeter(d: Difficulty, r: Rng): GenOut {
  if (r.chance(0.25)) {
    const limit = r.pick([20, 24, 30]);
    const entries: [string, number][] = [];
    const used = new Set<string>();
    while (entries.length < 5) {
      const t = r.int(0, 2);
      let label: string, area: number;
      if (t === 0) { const a = r.int(2, 8), b = r.int(2, 8); label = T(`Prostokąt ${a} × ${b}`, `Rectangle ${a} × ${b}`); area = a * b; }
      else if (t === 1) { const a = r.int(3, 7); label = T(`Kwadrat o boku ${a}`, `Square with side ${a}`); area = a * a; }
      else { const a = r.int(2, 6) * 2, h = r.int(3, 8); label = T(`Trójkąt: podstawa ${a}, wysokość ${h}`, `Triangle: base ${a}, height ${h}`); area = (a * h) / 2; }
      if (area === limit || used.has(label)) continue;
      used.add(label);
      entries.push([label, area < limit ? 0 : 1]);
    }
    return { prompt: T(`Przeciągnij figury (wymiary w cm) do właściwych skrzyń według ich pola.`, `Drag the shapes (dimensions in cm) into the right chests according to their area.`), answer: sort(r, entries, [T(`Pole < ${limit} cm²`, `Area < ${limit} cm²`), T(`Pole > ${limit} cm²`, `Area > ${limit} cm²`)]), steps: [T('Prostokąt: P = a·b, kwadrat: P = a², trójkąt: P = a·h/2', 'Rectangle: A = a·b, square: A = a², triangle: A = a·h/2')], hints: [T('Oblicz pole każdej figury.', 'Calculate the area of each shape.'), T('Pamiętaj, że pole trójkąta to połowa iloczynu podstawy i wysokości.', 'Remember that the area of a triangle is half the product of base and height.')], explanation: T(`Porównaj każde pole z ${limit} cm².`, `Compare each area with ${limit} cm².`) };
  }
  if (d === 1) {
    const a = r.int(3, 12), b = r.int(2, 9);
    if (r.chance(0.5)) return { prompt: T(`Oblicz pole prostokąta o bokach ${a} cm i ${b} cm.`, `Calculate the area of a rectangle with sides ${a} cm and ${b} cm.`), visual: { type: 'rect', w: a, h: b, unit: 'cm' }, answer: num(a * b, { unit: 'cm²' }), steps: ['P = a · b', `P = ${a} · ${b} = ${a * b} cm²`], hints: [T('Pole prostokąta to iloczyn długości boków.', 'The area of a rectangle is the product of its side lengths.'), `${a} · ${b}`], explanation: `P = ${a * b} cm²` };
    return { prompt: T(`Oblicz obwód prostokąta o bokach ${a} cm i ${b} cm.`, `Calculate the perimeter of a rectangle with sides ${a} cm and ${b} cm.`), visual: { type: 'rect', w: a, h: b, unit: 'cm' }, answer: num(2 * (a + b), { unit: 'cm' }), steps: [T('Obw = 2a + 2b', 'Perimeter = 2a + 2b'), T(`Obw = 2·${a} + 2·${b} = ${2 * (a + b)} cm`, `Perimeter = 2·${a} + 2·${b} = ${2 * (a + b)} cm`)], hints: [T('Obwód to suma długości wszystkich boków.', 'The perimeter is the sum of the lengths of all sides.'), `${a} + ${b} + ${a} + ${b}`], explanation: T(`Obw = ${2 * (a + b)} cm`, `Perimeter = ${2 * (a + b)} cm`) };
  }
  if (d === 2) {
    const base = r.int(2, 9) * 2, h = r.int(3, 10);
    return { prompt: T(`Oblicz pole trójkąta o podstawie ${base} cm i wysokości ${h} cm.`, `Calculate the area of a triangle with base ${base} cm and height ${h} cm.`), visual: { type: 'triangle', base, height: h, unit: 'cm' }, answer: num((base * h) / 2, { unit: 'cm²' }), steps: ['P = a · h / 2', `P = ${base} · ${h} / 2 = ${(base * h) / 2} cm²`], hints: [T('Pole trójkąta to połowa pola prostokąta o tych samych wymiarach.', 'The area of a triangle is half the area of a rectangle with the same dimensions.'), `${base} · ${h} = ${base * h}`], explanation: `P = ${(base * h) / 2} cm²` };
  }
  const a = r.int(6, 14), b = r.int(2, a - 2), h = r.int(2, 8) * 2 / (((a + b) % 2) ? 1 : 1);
  const P = ((a + b) * h) / 2;
  return { prompt: T(`Oblicz pole trapezu o podstawach ${a} cm i ${b} cm oraz wysokości ${h} cm.`, `Calculate the area of a trapezoid with bases ${a} cm and ${b} cm and height ${h} cm.`), visual: { type: 'trapezoid', a, b, h, unit: 'cm' }, answer: num(P, { unit: 'cm²' }), steps: ['P = (a + b) · h / 2', `P = (${a} + ${b}) · ${h} / 2 = ${a + b} · ${h} / 2 = ${fmt(P)} cm²`], hints: ['P = (a + b) · h / 2', `a + b = ${a + b}`], explanation: `P = ${fmt(P)} cm²` };
}

function volume(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(2, 9);
    return { prompt: T(`Oblicz objętość sześcianu o krawędzi ${a} cm.`, `Calculate the volume of a cube with edge ${a} cm.`), visual: { type: 'cuboid', a, b: a, c: a, unit: 'cm' }, answer: num(a ** 3, { unit: 'cm³' }), steps: ['V = a³', `V = ${a} · ${a} · ${a} = ${a ** 3} cm³`], hints: [T('Objętość sześcianu to krawędź do trzeciej potęgi.', 'The volume of a cube is the edge raised to the third power.'), `${a} · ${a} = ${a * a}`], explanation: `V = ${a ** 3} cm³` };
  }
  const a = r.int(2, 12), b = r.int(2, 8), c = r.int(2, 10);
  if (d === 2) return { prompt: T(`Oblicz objętość prostopadłościanu o wymiarach ${a} cm × ${b} cm × ${c} cm.`, `Calculate the volume of a cuboid measuring ${a} cm × ${b} cm × ${c} cm.`), visual: { type: 'cuboid', a, b, c, unit: 'cm' }, answer: num(a * b * c, { unit: 'cm³' }), steps: ['V = a · b · c', `V = ${a} · ${b} · ${c} = ${a * b * c} cm³`], hints: [T('Pomnóż długość, szerokość i wysokość.', 'Multiply the length, width and height.'), `${a} · ${b} = ${a * b}`], explanation: `V = ${a * b * c} cm³` };
  const A = r.int(2, 6) * 10, B = r.int(2, 5) * 10, C = r.int(2, 6) * 10;
  const L = (A * B * C) / 1000;
  return { prompt: T(`Akwarium ma wymiary ${A} cm × ${B} cm × ${C} cm. Ile litrów wody zmieści?`, `An aquarium measures ${A} cm × ${B} cm × ${C} cm. How many litres of water will it hold?`), visual: { type: 'cuboid', a: A, b: B, c: C, unit: 'cm' }, answer: num(L, { unit: 'l' }), steps: [`V = ${A} · ${B} · ${C} = ${fmt(A * B * C)} cm³`, T(`1 l = 1000 cm³, więc ${fmt(A * B * C)} : 1000 = ${fmt(L)} l`, `1 l = 1000 cm³, so ${fmt(A * B * C)} : 1000 = ${fmt(L)} l`)], hints: [T('Oblicz objętość w cm³, potem zamień na litry.', 'Calculate the volume in cm³, then convert to litres.'), T('1 litr = 1 dm³ = 1000 cm³', '1 litre = 1 dm³ = 1000 cm³')], explanation: T(`Akwarium zmieści ${fmt(L)} l.`, `The aquarium holds ${fmt(L)} l.`) };
}

function geometryBasics(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(30, 80), b = r.int(30, 150 - a);
    return { prompt: T(`Dwa kąty trójkąta mają ${a}° i ${b}°. Ile stopni ma trzeci kąt?`, `Two angles of a triangle measure ${a}° and ${b}°. How many degrees is the third angle?`), answer: num(180 - a - b, { unit: '°' }), steps: [T('Suma kątów w trójkącie = 180°', 'Sum of angles in a triangle = 180°'), `180° − ${a}° − ${b}° = ${180 - a - b}°`], hints: [T('Suma kątów wewnętrznych trójkąta wynosi 180°.', 'The interior angles of a triangle add up to 180°.'), `${a} + ${b} = ${a + b}`], explanation: T(`Trzeci kąt ma ${180 - a - b}°.`, `The third angle is ${180 - a - b}°.`) };
  }
  if (d === 2) {
    if (r.chance(0.5)) {
      const a = r.int(25, 155);
      return { prompt: T(`Kąty przyległe: jeden z nich ma ${a}°. Ile ma drugi?`, `Supplementary (adjacent) angles: one of them is ${a}°. What is the other?`), answer: num(180 - a, { unit: '°' }), steps: [T('Kąty przyległe sumują się do 180°.', 'Adjacent angles on a straight line add up to 180°.'), `180° − ${a}° = ${180 - a}°`], hints: [T('Kąty przyległe tworzą razem kąt półpełny.', 'Together, adjacent angles form a straight angle.'), T('Kąt półpełny ma 180°.', 'A straight angle measures 180°.')], explanation: T(`Drugi kąt: ${180 - a}°`, `Second angle: ${180 - a}°`) };
    }
    const sets: [string, string][] = [[T('Wszystkie boki równe', 'All sides equal'), T('Trójkąt równoboczny', 'Equilateral triangle')], [T('Jeden kąt prosty', 'One right angle'), T('Trójkąt prostokątny', 'Right triangle')], [T('Dwa boki równe', 'Two sides equal'), T('Trójkąt równoramienny', 'Isosceles triangle')], [T('Jeden kąt rozwarty', 'One obtuse angle'), T('Trójkąt rozwartokątny', 'Obtuse triangle')]];
    return { prompt: T('Dopasuj opis do nazwy trójkąta.', 'Match the description with the name of the triangle.'), answer: match(r, sets), steps: sets.map((s) => `${s[0]} → ${s[1]}`), hints: [T('Nazwy trójkątów wynikają z boków lub z kątów.', 'Triangle names come from their sides or their angles.'), T('Kąt prosty ma 90°, rozwarty więcej niż 90°.', 'A right angle is 90°, an obtuse angle is more than 90°.')], explanation: T('Trójkąty klasyfikujemy według boków i kątów.', 'We classify triangles by their sides and angles.') };
  }
  const trip = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]);
  return { prompt: T(`Przyprostokątne trójkąta prostokątnego mają ${trip[0]} cm i ${trip[1]} cm. Oblicz długość przeciwprostokątnej.`, `The legs of a right triangle are ${trip[0]} cm and ${trip[1]} cm. Calculate the length of the hypotenuse.`), visual: { type: 'rightTriangle', a: `${trip[0]}`, b: `${trip[1]}`, c: 'c' }, answer: num(trip[2], { unit: 'cm' }), steps: [T('Twierdzenie Pitagorasa: a² + b² = c²', 'Pythagorean theorem: a² + b² = c²'), `${trip[0]}² + ${trip[1]}² = ${trip[0] ** 2} + ${trip[1] ** 2} = ${trip[2] ** 2}`, `c = √${trip[2] ** 2} = ${trip[2]} cm`], hints: [T('Użyj twierdzenia Pitagorasa.', 'Use the Pythagorean theorem.'), `${trip[0]}² + ${trip[1]}² = ${trip[2] ** 2}`], explanation: `c = ${trip[2]} cm` };
}

function equations(d: Difficulty, r: Rng): GenOut {
  const x = r.int(-6, 12) || 3;
  if (d === 1) {
    const a = r.int(2, 20);
    if (r.chance(0.5)) return { prompt: T(`Rozwiąż równanie: x + ${a} = ${x + a}`, `Solve the equation: x + ${a} = ${x + a}`), answer: num(x), steps: [`x = ${x + a} − ${a}`, `x = ${x}`], hints: [T('Odejmij tę samą liczbę od obu stron.', 'Subtract the same number from both sides.'), `x = ${x + a} − ${a}`], explanation: `x = ${fmt(x)}` };
    const k = r.int(2, 9), xx = Math.abs(x) || 4;
    return { prompt: T(`Rozwiąż równanie: ${k}x = ${k * xx}`, `Solve the equation: ${k}x = ${k * xx}`), answer: num(xx), steps: [`x = ${k * xx} : ${k}`, `x = ${xx}`], hints: [T('Podziel obie strony przez współczynnik przy x.', 'Divide both sides by the coefficient of x.'), `x = ${k * xx} : ${k}`], explanation: `x = ${xx}` };
  }
  if (d === 2) {
    const a = r.int(2, 9), b = nonZero(r, -15, 15), c = a * x + b;
    if (r.chance(0.3)) {
      const wrong = c + b;
      return { prompt: T(`Znajdź błędny krok w rozwiązaniu równania ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(c)}`, `Find the wrong step in the solution of ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(c)}`), answer: { kind: 'error', steps: [`${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(c)}`, `${a}x = ${fmt(wrong)}`, `x = ${fmt(wrong / a)}`], wrong: 1 }, steps: [T(`Poprawnie: ${a}x = ${fmt(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${fmt(c - b)}`, `Correct: ${a}x = ${fmt(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${fmt(c - b)}`), `x = ${fmt(x)}`], hints: [T('Przenosząc liczbę na drugą stronę, zmieniamy jej znak.', 'When you move a number to the other side, its sign changes.'), T(`Sprawdź, co się stało z liczbą ${fmt(b)}.`, `Check what happened to the number ${fmt(b)}.`)], explanation: T(`W kroku 2 nie zmieniono znaku. Poprawny wynik: x = ${fmt(x)}.`, `In step 2 the sign was not changed. Correct result: x = ${fmt(x)}.`) };
    }
    return { prompt: T(`Rozwiąż równanie: ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(c)}`, `Solve the equation: ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(c)}`), answer: num(x), steps: [`${a}x = ${fmt(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${fmt(c - b)}`, `x = ${fmt(c - b)} : ${a} = ${fmt(x)}`], hints: [T('Najpierw przenieś wyraz wolny na prawą stronę.', 'First move the constant term to the right-hand side.'), `${a}x = ${fmt(c - b)}`], explanation: `x = ${fmt(x)}` };
  }
  const a = r.int(2, 6), b = r.int(1, 8), c = r.int(1, a - 1 || 1), e = a * (x + b) - c * x;
  return { prompt: T(`Rozwiąż równanie: ${a}(x + ${b}) = ${c === 1 ? '' : c}x ${e < 0 ? '−' : '+'} ${fmt(Math.abs(e))}`, `Solve the equation: ${a}(x + ${b}) = ${c === 1 ? '' : c}x ${e < 0 ? '−' : '+'} ${fmt(Math.abs(e))}`), answer: num(x), steps: [`${a}x + ${a * b} = ${c === 1 ? '' : c}x ${e < 0 ? '−' : '+'} ${Math.abs(e)}`, `${a}x − ${c}x = ${fmt(e)} − ${a * b}`, `${a - c}x = ${fmt(e - a * b)}`, `x = ${fmt(x)}`], hints: [T('Opuść nawias, a potem zbierz x po lewej stronie.', 'Expand the bracket, then collect the x terms on the left.'), `${a}(x + ${b}) = ${a}x + ${a * b}`], explanation: `x = ${fmt(x)}` };
}

function expressions(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(2, 9), b = r.int(1, 20), x = r.int(1, 10);
    return { prompt: T(`Oblicz wartość wyrażenia ${a}x + ${b} dla x = ${x}.`, `Evaluate ${a}x + ${b} for x = ${x}.`), answer: num(a * x + b), steps: [`${a} · ${x} + ${b}`, `= ${a * x} + ${b} = ${a * x + b}`], hints: [T('Wstaw liczbę w miejsce x.', 'Substitute the number for x.'), `${a} · ${x} = ${a * x}`], explanation: T(`Wartość: ${a * x + b}`, `Value: ${a * x + b}`) };
  }
  if (d === 2) {
    const a = r.int(2, 9), b = r.int(1, 9), c = r.int(1, 9), e = r.int(1, 9);
    return { prompt: T(`Uprość wyrażenie (redukcja wyrazów podobnych):\n${a}x + ${c} + ${b}x − ${e}`, `Simplify the expression (collect like terms):\n${a}x + ${c} + ${b}x − ${e}`), answer: { kind: 'fill', template: `{0}x + ({1})`, values: [a + b, c - e] }, steps: [T(`Wyrazy z x: ${a}x + ${b}x = ${a + b}x`, `Terms with x: ${a}x + ${b}x = ${a + b}x`), T(`Liczby: ${c} − ${e} = ${c - e}`, `Numbers: ${c} − ${e} = ${c - e}`), T(`Wynik: ${a + b}x ${c - e < 0 ? '−' : '+'} ${Math.abs(c - e)}`, `Result: ${a + b}x ${c - e < 0 ? '−' : '+'} ${Math.abs(c - e)}`)], hints: [T('Dodawaj osobno wyrazy z x, osobno liczby.', 'Add the x terms and the numbers separately.'), `${a}x + ${b}x = ${a + b}x`], explanation: `${a + b}x ${c - e < 0 ? '−' : '+'} ${Math.abs(c - e)}` };
  }
  const a = r.int(2, 5), b = r.int(1, 6), c = r.int(2, 5), x = r.int(-4, 4);
  const val = a * (x + b) - c * x;
  return { prompt: T(`Oblicz wartość wyrażenia ${a}(x + ${b}) − ${c}x dla x = ${fmt(x)}.`, `Evaluate ${a}(x + ${b}) − ${c}x for x = ${fmt(x)}.`), answer: num(val), steps: [`${a} · (${fmt(x)} + ${b}) − ${c} · ${fp(x)}`, `= ${a} · ${x + b} − ${fmt(c * x)}`, `= ${fmt(a * (x + b))} ${c * x < 0 ? '+ ' + fmt(-c * x) : '− ' + fmt(c * x)} = ${fmt(val)}`], hints: [T('Wstaw x i licz w poprawnej kolejności.', 'Substitute x and calculate in the correct order.'), `x + ${b} = ${x + b}`], explanation: T(`Wartość: ${fmt(val)}`, `Value: ${fmt(val)}`) };
}

function coordinates(d: Difficulty, r: Rng): GenOut {
  const range = 6;
  const x = r.int(-5, 5), y = r.int(-5, 5);
  if (d === 1) return { prompt: T(`Zaznacz na mapie gwiezdnej punkt A = (${fmt(x)}; ${fmt(y)}).`, `Mark the point A = (${fmt(x)}; ${fmt(y)}) on the star map.`), answer: { kind: 'point', x, y, range }, steps: [T(`Pierwsza współrzędna (x = ${fmt(x)}) – w ${x >= 0 ? 'prawo' : 'lewo'} od zera.`, `First coordinate (x = ${fmt(x)}) – to the ${x >= 0 ? 'right' : 'left'} of zero.`), T(`Druga współrzędna (y = ${fmt(y)}) – w ${y >= 0 ? 'górę' : 'dół'}.`, `Second coordinate (y = ${fmt(y)}) – ${y >= 0 ? 'up' : 'down'}.`)], hints: [T('Pierwsza liczba to x (poziomo), druga to y (pionowo).', 'The first number is x (horizontal), the second is y (vertical).'), T(`Idź ${Math.abs(x)} kratek w ${x >= 0 ? 'prawo' : 'lewo'}.`, `Move ${Math.abs(x)} squares to the ${x >= 0 ? 'right' : 'left'}.`)], explanation: T(`Punkt A leży w (${fmt(x)}; ${fmt(y)}).`, `Point A is at (${fmt(x)}; ${fmt(y)}).`) };
  if (d === 2) {
    const ox = r.chance(0.5);
    const tx = ox ? x : -x, ty = ox ? -y : y;
    if (tx === x && ty === y) return coordinates(1, r);
    return { prompt: T(`Zaznacz punkt symetryczny do P = (${fmt(x)}; ${fmt(y)}) względem osi ${ox ? 'OX' : 'OY'}.`, `Mark the point symmetric to P = (${fmt(x)}; ${fmt(y)}) with respect to the ${ox ? 'x-axis' : 'y-axis'}.`), answer: { kind: 'point', x: tx, y: ty, range }, steps: [T(`Symetria względem osi ${ox ? 'OX zmienia znak współrzędnej y' : 'OY zmienia znak współrzędnej x'}.`, `Reflection in the ${ox ? 'x-axis changes the sign of the y-coordinate' : 'y-axis changes the sign of the x-coordinate'}.`), `P' = (${fmt(tx)}; ${fmt(ty)})`], hints: [T('Odbicie w osi – punkt przechodzi na drugą stronę osi w tej samej odległości.', 'Reflection in an axis – the point moves to the other side of the axis at the same distance.'), ox ? T('x się nie zmienia.', 'x does not change.') : T('y się nie zmienia.', 'y does not change.')], explanation: `P' = (${fmt(tx)}; ${fmt(ty)})` };
  }
  const x2 = x + 2 * r.int(-2, 2), y2 = y + 2 * r.int(-2, 2);
  const mx = (x + x2) / 2, my = (y + y2) / 2;
  if (Math.abs(x2) > 6 || Math.abs(y2) > 6 || (x === x2 && y === y2)) return coordinates(3, r);
  return { prompt: T(`Zaznacz środek odcinka AB, gdzie A = (${fmt(x)}; ${fmt(y)}), B = (${fmt(x2)}; ${fmt(y2)}).`, `Mark the midpoint of segment AB, where A = (${fmt(x)}; ${fmt(y)}), B = (${fmt(x2)}; ${fmt(y2)}).`), answer: { kind: 'point', x: mx, y: my, range, curve: { type: 'points', pts: [[x, y], [x2, y2]] } }, steps: ['S = ((xA + xB)/2; (yA + yB)/2)', T(`S = (${fmt(mx)}; ${fmt(my)})`, `M = (${fmt(mx)}; ${fmt(my)})`)], hints: [T('Środek odcinka ma współrzędne będące średnimi współrzędnych końców.', 'The coordinates of the midpoint are the averages of the endpoint coordinates.'), `x = (${fmt(x)} + ${fp(x2)}) / 2 = ${fmt(mx)}`], explanation: T(`S = (${fmt(mx)}; ${fmt(my)})`, `M = (${fmt(mx)}; ${fmt(my)})`) };
}

function patterns(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(1, 20), s = r.int(2, 9);
    const seq = [0, 1, 2, 3].map((i) => a + i * s);
    return { prompt: T(`Jaka liczba jest następna w ciągu?\n${seq.join(', ')}, …`, `What is the next number in the sequence?\n${seq.join(', ')}, …`), answer: num(a + 4 * s), steps: [T(`Różnica między kolejnymi wyrazami: ${s}`, `Difference between consecutive terms: ${s}`), `${seq[3]} + ${s} = ${a + 4 * s}`], hints: [T('Sprawdź, o ile rosną kolejne liczby.', 'Check how much the numbers increase each time.'), `${seq[1]} − ${seq[0]} = ${s}`], explanation: T(`Każdy wyraz jest o ${s} większy: ${a + 4 * s}.`, `Each term is ${s} greater: ${a + 4 * s}.`) };
  }
  if (d === 2) {
    const a = r.int(1, 5), q = r.pick([2, 3]);
    const seq = [0, 1, 2, 3, 4].map((i) => a * q ** i);
    const miss = r.int(1, 3);
    const shown = seq.map((v, i) => (i === miss ? '{0}' : String(v))).join(', ');
    return { prompt: T('Uzupełnij brakujący wyraz ciągu.', 'Fill in the missing term of the sequence.'), answer: { kind: 'fill', template: shown, values: [seq[miss]] }, steps: [T(`Każdy wyraz jest ${q} razy większy od poprzedniego.`, `Each term is ${q} times the previous one.`), `${seq[miss - 1]} × ${q} = ${seq[miss]}`], hints: [T('Podziel sąsiednie wyrazy przez siebie.', 'Divide neighbouring terms by each other.'), T(`${seq[miss + 1]} : ${seq[miss]} = ?  – sprawdź mnożnik.`, `${seq[miss + 1]} : ${seq[miss]} = ?  – check the multiplier.`)], explanation: T(`Brakujący wyraz: ${seq[miss]}`, `Missing term: ${seq[miss]}`) };
  }
  const start = r.int(1, 4);
  const seq = [0, 1, 2, 3].map((i) => (start + i) ** 2);
  return { prompt: T(`Jaka liczba jest następna?\n${seq.join(', ')}, …`, `What is the next number?\n${seq.join(', ')}, …`), answer: num((start + 4) ** 2), steps: [T(`To kwadraty kolejnych liczb: ${start}², ${start + 1}², ${start + 2}², ${start + 3}²`, `These are squares of consecutive numbers: ${start}², ${start + 1}², ${start + 2}², ${start + 3}²`), T(`Następny: ${start + 4}² = ${(start + 4) ** 2}`, `Next: ${start + 4}² = ${(start + 4) ** 2}`)], hints: [T('Różnice między wyrazami rosną – spróbuj potęg.', 'The differences between terms grow – try powers.'), `${seq[0]} = ${start}²`], explanation: `${start + 4}² = ${(start + 4) ** 2}` };
}

function powersA(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(2, 10), n = a <= 5 ? r.int(2, 3) : 2;
    return { prompt: T(`Oblicz: ${a}${n === 2 ? '²' : '³'}`, `Calculate: ${a}${n === 2 ? '²' : '³'}`), answer: num(a ** n), steps: [`${a}${n === 2 ? '²' : '³'} = ${Array(n).fill(a).join(' · ')} = ${a ** n}`], hints: [T('Potęga to wielokrotne mnożenie tej samej liczby.', 'A power is repeated multiplication of the same number.'), `${a} · ${a} = ${a * a}`], explanation: `${a ** n}` };
  }
  if (d === 2) {
    const s = r.int(2, 15);
    return { prompt: T(`Oblicz: √${s * s}`, `Calculate: √${s * s}`), answer: num(s), steps: [T(`Szukamy liczby nieujemnej, której kwadrat wynosi ${s * s}.`, `We look for the non-negative number whose square is ${s * s}.`), T(`${s}² = ${s * s}, więc √${s * s} = ${s}`, `${s}² = ${s * s}, so √${s * s} = ${s}`)], hints: [T('Jaka liczba podniesiona do kwadratu daje ', 'Which number squared gives ') + s * s + '?', `${s - 1}² = ${(s - 1) ** 2}, ${s + 1}² = ${(s + 1) ** 2}`], explanation: `√${s * s} = ${s}` };
  }
  const a = r.pick([2, 3, 5, 10]), m = r.int(2, 5), n = r.int(2, 5);
  return { prompt: T(`Zapisz w postaci jednej potęgi: ${a}^${m} · ${a}^${n} = ${a}^?`, `Write as a single power: ${a}^${m} · ${a}^${n} = ${a}^?`), answer: num(m + n), steps: ['aᵐ · aⁿ = aᵐ⁺ⁿ', `${a}^${m} · ${a}^${n} = ${a}^${m + n}`], hints: [T('Przy mnożeniu potęg o tej samej podstawie wykładniki się dodaje.', 'When multiplying powers with the same base, add the exponents.'), `${m} + ${n} = ?`], explanation: T(`Wykładnik: ${m + n}`, `Exponent: ${m + n}`) };
}

function stats(d: Difficulty, r: Rng): GenOut {
  const n = d === 1 ? 4 : 5;
  let vals: number[];
  for (;;) {
    vals = Array.from({ length: n }, () => r.int(1, 10) + (d === 3 ? r.int(0, 10) : 0));
    const sum = vals.reduce((a, b) => a + b, 0);
    if (sum % n === 0) break;
  }
  const sum = vals.reduce((a, b) => a + b, 0);
  if (d === 3 && r.chance(0.5)) {
    const s = vals.slice().sort((a, b) => a - b);
    return { prompt: T(`Wyniki uczniów w punktach: ${vals.join(', ')}. Podaj medianę.`, `Students' scores in points: ${vals.join(', ')}. Find the median.`), answer: num(s[2]), steps: [T(`Porządkujemy: ${s.join(', ')}`, `Sort: ${s.join(', ')}`), T(`Środkowa (3.) wartość: ${s[2]}`, `Middle (3rd) value: ${s[2]}`)], hints: [T('Mediana to środkowa wartość w uporządkowanym zbiorze.', 'The median is the middle value of an ordered data set.'), T(`Uporządkowane: ${s.join(', ')}`, `Sorted: ${s.join(', ')}`)], explanation: T(`Mediana = ${s[2]}`, `Median = ${s[2]}`) };
  }
  return { prompt: T(`Strażnik zebrał kryształy w kolejnych dniach: ${vals.join(', ')}. Oblicz średnią liczbę kryształów na dzień.`, `A guard collected crystals on consecutive days: ${vals.join(', ')}. Calculate the mean number of crystals per day.`), answer: num(sum / n), steps: [T(`Suma: ${vals.join(' + ')} = ${sum}`, `Sum: ${vals.join(' + ')} = ${sum}`), T(`Średnia: ${sum} : ${n} = ${sum / n}`, `Mean: ${sum} : ${n} = ${sum / n}`)], hints: [T('Średnia = suma wszystkich wartości : ich liczba.', 'Mean = sum of all values : number of values.'), T(`Suma = ${sum}`, `Sum = ${sum}`)], explanation: T(`Średnia = ${sum / n}`, `Mean = ${sum / n}`) };
}

function probabilityA(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const k = r.int(1, 6);
    const type = r.int(0, 1);
    if (type === 0) return { prompt: T(`Rzucamy kostką sześcienną. Jakie jest prawdopodobieństwo, że wypadnie ${k} oczek?\n(wpisz ułamek)`, `We roll a six-sided die. What is the probability of rolling ${k}?\n(type a fraction)`), answer: num(1 / 6, { display: '1/6' }), steps: [T('Wszystkich wyników: 6', 'All outcomes: 6'), T('Sprzyjających: 1', 'Favourable outcomes: 1'), 'P = 1/6'], hints: [T('P = liczba wyników sprzyjających / liczba wszystkich wyników.', 'P = number of favourable outcomes / number of all outcomes.'), T('Kostka ma 6 ścian.', 'A die has 6 faces.')], explanation: 'P = 1/6' };
    return { prompt: T('Rzucamy kostką. Jakie jest prawdopodobieństwo, że wypadnie parzysta liczba oczek?', 'We roll a die. What is the probability of rolling an even number?'), answer: num(0.5, { display: '1/2' }), steps: [T('Parzyste: 2, 4, 6 – 3 wyniki', 'Even: 2, 4, 6 – 3 outcomes'), 'P = 3/6 = 1/2'], hints: [T('Wypisz parzyste liczby od 1 do 6.', 'List the even numbers from 1 to 6.'), T('Są trzy: 2, 4, 6.', 'There are three: 2, 4, 6.')], explanation: 'P = 1/2' };
  }
  const red = r.int(1, 8), blue = r.int(1, 8), green = d === 3 ? r.int(1, 6) : 0;
  const total = red + blue + green;
  return { prompt: T(`W magicznym worku jest ${red} czerwonych, ${blue} niebieskich${green ? ` i ${green} zielonych` : ''} kul. Losujemy jedną. Jakie jest prawdopodobieństwo wylosowania kuli ${green ? 'innej niż czerwona' : 'niebieskiej'}?`, `A magic bag contains ${red} red, ${blue} blue${green ? ` and ${green} green` : ''} balls. We draw one. What is the probability of drawing a ${green ? 'ball that is not red' : 'blue ball'}?`), answer: num(green ? (blue + green) / total : blue / total, { display: frac(green ? blue + green : blue, total) }), steps: [T(`Wszystkich kul: ${total}`, `All balls: ${total}`), T(`Sprzyjających: ${green ? blue + green : blue}`, `Favourable: ${green ? blue + green : blue}`), `P = ${frac(green ? blue + green : blue, total)}`], hints: [T('Policz wszystkie kule i kule sprzyjające.', 'Count all the balls and the favourable balls.'), T(`Wszystkich: ${total}`, `All: ${total}`)], explanation: `P = ${frac(green ? blue + green : blue, total)}` };
}

function dataA(d: Difficulty, r: Rng): GenOut {
  const labels = getLang() === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : ['Pn', 'Wt', 'Śr', 'Cz', 'Pt'];
  const values = labels.map(() => r.int(2, 12) * (d === 3 ? 5 : 1));
  const max = Math.max(...values), min = Math.min(...values);
  const iMax = values.indexOf(max);
  const v = d === 1 ? 0 : d === 2 ? 1 : 2;
  if (v === 0) return { prompt: T('Wykres pokazuje, ile goblinów pokonano w kolejnych dniach. Którego dnia pokonano ich najwięcej?', 'The chart shows how many goblins were defeated on consecutive days. On which day were the most defeated?'), visual: { type: 'bars', labels, values, title: T('Pokonane gobliny', 'Defeated goblins') }, answer: choice(r, labels[iMax], labels.filter((_, i) => values[i] !== max)), steps: [T(`Najwyższy słupek: ${labels[iMax]} (${max})`, `Tallest bar: ${labels[iMax]} (${max})`)], hints: [T('Znajdź najwyższy słupek.', 'Find the tallest bar.'), T('Porównaj wysokości słupków.', 'Compare the heights of the bars.')], explanation: T(`Najwięcej: ${labels[iMax]}`, `Most: ${labels[iMax]}`) };
  if (v === 1) return { prompt: T('Ile łącznie goblinów pokonano w ciągu tych 5 dni?', 'How many goblins were defeated in total during these 5 days?'), visual: { type: 'bars', labels, values, title: T('Pokonane gobliny', 'Defeated goblins') }, answer: num(values.reduce((a, b) => a + b, 0)), steps: [`${values.join(' + ')} = ${values.reduce((a, b) => a + b, 0)}`], hints: [T('Odczytaj wartości wszystkich słupków i dodaj je.', 'Read the values of all bars and add them up.'), T(`Pn: ${values[0]}`, `Mon: ${values[0]}`)], explanation: T(`Razem: ${values.reduce((a, b) => a + b, 0)}`, `Total: ${values.reduce((a, b) => a + b, 0)}`) };
  return { prompt: T('O ile więcej goblinów pokonano w najlepszym dniu niż w najsłabszym?', 'How many more goblins were defeated on the best day than on the worst?'), visual: { type: 'bars', labels, values, title: T('Pokonane gobliny', 'Defeated goblins') }, answer: num(max - min), steps: [T(`Najwięcej: ${max}, najmniej: ${min}`, `Most: ${max}, fewest: ${min}`), `${max} − ${min} = ${max - min}`], hints: [T('Znajdź najwyższy i najniższy słupek.', 'Find the tallest and the shortest bar.'), T(`Najwyższy: ${max}`, `Tallest: ${max}`)], explanation: T(`Różnica: ${max - min}`, `Difference: ${max - min}`) };
}

export const CATEGORIES_A: CategoryDef[] = [
  { id: 'a_arith', name: T('Cztery działania', 'Four operations'), level: 'A', branch: 'arytmetyka', generate: arith },
  { id: 'a_order', name: T('Kolejność wykonywania działań', 'Order of operations'), level: 'A', branch: 'arytmetyka', generate: orderOps },
  { id: 'a_integers', name: T('Liczby całkowite', 'Integers'), level: 'A', branch: 'arytmetyka', generate: integers },
  { id: 'a_fractions', name: T('Ułamki zwykłe', 'Common fractions'), level: 'A', branch: 'ulamki', generate: fractions },
  { id: 'a_decimals', name: T('Ułamki dziesiętne', 'Decimals'), level: 'A', branch: 'ulamki', generate: decimals },
  { id: 'a_percent', name: T('Procenty', 'Percentages'), level: 'A', branch: 'ulamki', generate: percent },
  { id: 'a_proportion', name: T('Proporcje i skala', 'Proportions and scale'), level: 'A', branch: 'ulamki', generate: proportion },
  { id: 'a_units', name: T('Jednostki miar', 'Units of measurement'), level: 'A', branch: 'technika', generate: units },
  { id: 'a_area', name: T('Pola i obwody figur', 'Area and perimeter'), level: 'A', branch: 'geometria', generate: areaPerimeter },
  { id: 'a_volume', name: T('Objętość brył', 'Volume of solids'), level: 'A', branch: 'geometria', generate: volume },
  { id: 'a_geometry', name: T('Kąty i trójkąty', 'Angles and triangles'), level: 'A', branch: 'geometria', generate: geometryBasics },
  { id: 'a_equations', name: T('Proste równania', 'Simple equations'), level: 'A', branch: 'algebra', generate: equations },
  { id: 'a_expressions', name: T('Wyrażenia algebraiczne', 'Algebraic expressions'), level: 'A', branch: 'algebra', generate: expressions },
  { id: 'a_coordinates', name: T('Układ współrzędnych', 'Coordinate plane'), level: 'A', branch: 'funkcje', generate: coordinates },
  { id: 'a_patterns', name: T('Ciągi i regularności', 'Sequences and patterns'), level: 'A', branch: 'analiza', generate: patterns },
  { id: 'a_powers', name: T('Potęgi i pierwiastki', 'Powers and roots'), level: 'A', branch: 'arytmetyka', generate: powersA },
  { id: 'a_stats', name: T('Średnia i mediana', 'Mean and median'), level: 'A', branch: 'statystyka', generate: stats },
  { id: 'a_probability', name: T('Prawdopodobieństwo', 'Probability'), level: 'A', branch: 'statystyka', generate: probabilityA },
  { id: 'a_data', name: T('Odczytywanie wykresów', 'Reading charts'), level: 'A', branch: 'statystyka', generate: dataA },
];

// eksport pomocniczy do testów
export { numDistractors };
