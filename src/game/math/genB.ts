// ===== Generatory zadań – POZIOM B (liceum) =====
import type { CategoryDef, Difficulty, Rng } from '../types';
import { fmt, fp, frac, gcd, linearStr, quadStr, round } from './format';
import { choice, num, nonZero, numDistractors, type GenOut } from './helpers';
import { T } from '../i18n';

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

function powers(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.pick([2, 3, 5, 7]), m = r.int(2, 9), n = r.int(2, 9), k = r.int(1, m + n - 1);
    const e = m + n - k;
    return { prompt: T(`Zapisz jako jedną potęgę liczby ${a}:\n${a}${sup(m)} · ${a}${sup(n)} : ${a}${sup(k)} = ${a}^?`, `Write as a single power of ${a}:\n${a}${sup(m)} · ${a}${sup(n)} : ${a}${sup(k)} = ${a}^?`), answer: num(e), steps: ['aᵐ · aⁿ = aᵐ⁺ⁿ,  aᵐ : aⁿ = aᵐ⁻ⁿ', `${m} + ${n} − ${k} = ${e}`], hints: [T('Przy mnożeniu potęg o tej samej podstawie dodajemy wykładniki, przy dzieleniu odejmujemy.', 'When multiplying powers with the same base we add the exponents, when dividing we subtract them.'), `${m} + ${n} = ${m + n}`], explanation: `${a}${sup(e)}` };
  }
  if (d === 2) {
    const a = r.pick([2, 3, 4, 5, 10]), n = r.int(1, a === 10 ? 3 : a === 2 ? 5 : 3);
    const val = 1 / a ** n;
    return { prompt: T(`Oblicz: ${a}${sup(-n)}\n(wpisz ułamek lub liczbę dziesiętną)`, `Calculate: ${a}${sup(-n)}\n(type a fraction or a decimal)`), answer: num(val, { display: `1/${a ** n}` }), steps: ['a⁻ⁿ = 1/aⁿ', `${a}${sup(-n)} = 1/${a}${sup(n)} = 1/${a ** n}`], hints: [T('Wykładnik ujemny oznacza odwrotność.', 'A negative exponent means the reciprocal.'), `${a}${sup(n)} = ${a ** n}`], explanation: `${a}${sup(-n)} = 1/${a ** n}` };
  }
  const a = r.int(2, 9), b = r.int(2, 5), m = r.int(3, 9), n = r.int(-6, 4);
  let mant = a * b, exp = m + n;
  if (mant >= 10) { mant /= 10; exp += 1; }
  return { prompt: T(`Oblicz iloczyn i zapisz w notacji wykładniczej:\n(${a} · 10${sup(m)}) · (${b} · 10${sup(n)}) = ${fmt(mant)} · 10^?`, `Multiply and write in scientific notation:\n(${a} · 10${sup(m)}) · (${b} · 10${sup(n)}) = ${fmt(mant)} · 10^?`), answer: num(exp), steps: [`${a} · ${b} = ${a * b}, 10${sup(m)} · 10${sup(n)} = 10${sup(m + n)}`, `${a * b} · 10${sup(m + n)} = ${fmt(mant)} · 10${sup(exp)}`], hints: [T('Mnożymy osobno liczby i osobno potęgi 10.', 'Multiply the numbers and the powers of 10 separately.'), T('W notacji wykładniczej mantysa jest z przedziału [1; 10).', 'In scientific notation the mantissa is in the interval [1; 10).')], explanation: `${fmt(mant)} · 10${sup(exp)}` };
}

function roots(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(2, 9), b = r.int(2, 9);
    return { prompt: T(`Oblicz: √${a * a} · √${b * b}`, `Calculate: √${a * a} · √${b * b}`), answer: num(a * b), steps: [`√${a * a} = ${a}, √${b * b} = ${b}`, `${a} · ${b} = ${a * b}`], hints: [T('Oblicz każdy pierwiastek osobno.', 'Calculate each root separately.'), `√${a * a} = ${a}`], explanation: `${a * b}` };
  }
  if (d === 2) {
    const k = r.int(2, 6), m = r.pick([2, 3, 5, 6, 7]);
    return { prompt: T(`Wyłącz czynnik przed znak pierwiastka:\n√${k * k * m} = ▢√${m}`, `Take the factor out of the root:\n√${k * k * m} = ▢√${m}`), answer: { kind: 'fill', template: `{0}√${m}`, values: [k] }, steps: [`${k * k * m} = ${k * k} · ${m}`, `√${k * k * m} = √${k * k} · √${m} = ${k}√${m}`], hints: [T(`Znajdź największy kwadrat dzielący ${k * k * m}.`, `Find the largest square that divides ${k * k * m}.`), `${k * k * m} = ${k * k} · ${m}`], explanation: `√${k * k * m} = ${k}√${m}` };
  }
  const base = r.pick([[8, 3], [27, 3], [16, 4], [32, 5], [64, 3], [125, 3], [81, 4]] as [number, number][]);
  const root = Math.round(Math.pow(base[0], 1 / base[1]));
  const p = r.int(1, base[1] - 1 || 1);
  return { prompt: T(`Oblicz: ${base[0]}^(${p}/${base[1]})`, `Calculate: ${base[0]}^(${p}/${base[1]})`), answer: num(root ** p), steps: [T(`${base[0]}^(1/${base[1]}) = ${root}  (bo ${root}${sup(base[1])} = ${base[0]})`, `${base[0]}^(1/${base[1]}) = ${root}  (because ${root}${sup(base[1])} = ${base[0]})`), `${root}${sup(p)} = ${root ** p}`], hints: ['a^(p/n) = (ⁿ√a)ᵖ', T(`Pierwiastek stopnia ${base[1]} z ${base[0]} to ${root}.`, `The root of degree ${base[1]} of ${base[0]} is ${root}.`)], explanation: `${base[0]}^(${p}/${base[1]}) = ${root ** p}` };
}

function absValue(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(-20, 20), b = r.int(-20, 20);
    return { prompt: T(`Oblicz: |${fmt(a)}| − |${fmt(b)}|`, `Calculate: |${fmt(a)}| − |${fmt(b)}|`), answer: num(Math.abs(a) - Math.abs(b)), steps: [`|${fmt(a)}| = ${Math.abs(a)}, |${fmt(b)}| = ${Math.abs(b)}`, `${Math.abs(a)} − ${Math.abs(b)} = ${fmt(Math.abs(a) - Math.abs(b))}`], hints: [T('Wartość bezwzględna to odległość od zera – jest zawsze nieujemna.', 'Absolute value is the distance from zero – it is never negative.'), `|${fmt(a)}| = ${Math.abs(a)}`], explanation: fmt(Math.abs(a) - Math.abs(b)) };
  }
  if (d === 2) {
    const a = r.int(-8, 8), b = r.int(1, 9);
    return { prompt: T(`Rozwiąż równanie |x ${a < 0 ? '+' : '−'} ${Math.abs(a)}| = ${b}.\nWpisz rozwiązania: mniejsze i większe.`, `Solve the equation |x ${a < 0 ? '+' : '−'} ${Math.abs(a)}| = ${b}.\nEnter the solutions: smaller and larger.`), answer: { kind: 'fill', template: 'x₁ = {0},  x₂ = {1}', values: [a - b, a + b] }, steps: [T(`x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = ${b}  lub  x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = −${b}`, `x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = ${b}  or  x ${a < 0 ? '+' : '−'} ${Math.abs(a)} = −${b}`), T(`x = ${fmt(a + b)}  lub  x = ${fmt(a - b)}`, `x = ${fmt(a + b)}  or  x = ${fmt(a - b)}`)], hints: [T('|t| = b oznacza t = b lub t = −b.', '|t| = b means t = b or t = −b.'), `x = ${fmt(a)} ± ${b}`], explanation: `x₁ = ${fmt(a - b)}, x₂ = ${fmt(a + b)}` };
  }
  const a = r.int(-9, 9), b = r.int(1, 7);
  return { prompt: T(`Ile liczb całkowitych spełnia nierówność |x ${a < 0 ? '+' : '−'} ${Math.abs(a)}| ≤ ${b}?`, `How many integers satisfy the inequality |x ${a < 0 ? '+' : '−'} ${Math.abs(a)}| ≤ ${b}?`), answer: num(2 * b + 1), steps: [`${fmt(a - b)} ≤ x ≤ ${fmt(a + b)}`, T(`Liczb całkowitych: ${fmt(a + b)} − (${fmt(a - b)}) + 1 = ${2 * b + 1}`, `Number of integers: ${fmt(a + b)} − (${fmt(a - b)}) + 1 = ${2 * b + 1}`)], hints: ['|x − a| ≤ b ⇔ a − b ≤ x ≤ a + b', T(`Przedział: [${fmt(a - b)}; ${fmt(a + b)}]`, `Interval: [${fmt(a - b)}; ${fmt(a + b)}]`)], explanation: T(`${2 * b + 1} liczb`, `${2 * b + 1} numbers`) };
}

function percentB(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const p1 = r.int(10, 40), p2 = p1 + r.int(2, 15);
    return { prompt: T(`Poparcie dla Gildii Magów wzrosło z ${p1}% do ${p2}%. O ile punktów procentowych wzrosło?`, `Support for the Mages' Guild rose from ${p1}% to ${p2}%. By how many percentage points did it rise?`), answer: num(p2 - p1, { unit: 'p.p.' }), steps: [`${p2}% − ${p1}% = ${p2 - p1} p.p.`], hints: [T('Punkty procentowe to zwykła różnica procentów.', 'Percentage points are simply the difference between percentages.'), `${p2} − ${p1}`], explanation: T(`${p2 - p1} punktów procentowych`, `${p2 - p1} percentage points`) };
  }
  if (d === 2) {
    const p = r.pick([10, 20, 25, 50]);
    const back = round((p / (100 + p)) * 100, 2);
    return { prompt: T(`Cenę eliksiru podniesiono o ${p}%. O ile procent trzeba ją teraz obniżyć, aby wróciła do wartości początkowej?\n(podaj z dokładnością do 0,01)`, `The price of an elixir was raised by ${p}%. By what percentage must it now be lowered to return to the original value?\n(give the answer to 0.01)`), answer: num(back, { tol: 0.011, unit: '%' }), steps: [T(`Nowa cena: ${fmt(1 + p / 100)} · c`, `New price: ${fmt(1 + p / 100)} · c`), T(`Obniżka: ${fmt(p / 100)}c / ${fmt(1 + p / 100)}c = ${fmt(p / (100 + p), 4)}`, `Reduction: ${fmt(p / 100)}c / ${fmt(1 + p / 100)}c = ${fmt(p / (100 + p), 4)}`), `≈ ${fmt(back)}%`], hints: [T('Obniżkę liczymy od nowej, wyższej ceny.', 'The reduction is calculated from the new, higher price.'), T(`Szukamy p: ${fmt(1 + p / 100)} · (1 − p) = 1`, `We look for p: ${fmt(1 + p / 100)} · (1 − p) = 1`)], explanation: `≈ ${fmt(back)}%` };
  }
  const K = r.pick([1000, 2000, 5000, 10000]), p = r.pick([2, 4, 5, 10]), n = 2;
  const res = round(K * (1 + p / 100) ** n, 2);
  return { prompt: T(`Skarbiec złożył ${fmt(K)} kryształów na lokacie ${p}% w skali roku z roczną kapitalizacją. Ile będzie po ${n} latach?`, `The treasury deposited ${fmt(K)} crystals at ${p}% per year, compounded annually. How much will there be after ${n} years?`), answer: num(res, { tol: 0.01 }), steps: ['Kₙ = K · (1 + p)ⁿ', `K₂ = ${fmt(K)} · ${fmt(1 + p / 100)}² = ${fmt(K)} · ${fmt((1 + p / 100) ** 2, 4)}`, `= ${fmt(res)}`], hints: [T('Procent składany: odsetki doliczane są do kapitału.', 'Compound interest: interest is added to the capital.'), T(`Po roku: ${fmt(K * (1 + p / 100))}`, `After a year: ${fmt(K * (1 + p / 100))}`)], explanation: T(`${fmt(res)} kryształów`, `${fmt(res)} crystals`) };
}

function fractionsB(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(1, 4), b = r.int(2, 5), n = 2;
    if (gcd(a, b) !== 1) return fractionsB(d, r);
    return { prompt: T(`Oblicz: (${a}/${b})${sup(-n)}`, `Calculate: (${a}/${b})${sup(-n)}`), answer: num((b / a) ** n, { display: frac(b ** n, a ** n) }), steps: [`(${a}/${b})⁻² = (${b}/${a})²`, `= ${b ** 2}/${a ** 2}${a === 1 ? ' = ' + b ** 2 : ''}`], hints: [T('Wykładnik ujemny odwraca ułamek.', 'A negative exponent flips the fraction.'), `(${a}/${b})⁻¹ = ${b}/${a}`], explanation: frac(b ** 2, a ** 2) };
  }
  const a = r.int(1, 5), b = r.int(2, 6), c = r.int(1, 5), e = r.int(2, 6), f = r.int(1, 5), g = r.int(2, 6);
  const N = a * e * g - b * c * f, D = b * e * g;
  return { prompt: T(`Oblicz: ${a}/${b} − ${c}/${e} · ${f}/${g}`, `Calculate: ${a}/${b} − ${c}/${e} · ${f}/${g}`), answer: num(N / D, { display: frac(N, D) }), steps: [T(`Najpierw mnożenie: ${c}/${e} · ${f}/${g} = ${frac(c * f, e * g)}`, `Multiplication first: ${c}/${e} · ${f}/${g} = ${frac(c * f, e * g)}`), `${a}/${b} − ${frac(c * f, e * g)} = ${frac(N, D)}`], hints: [T('Mnożenie przed odejmowaniem.', 'Multiplication before subtraction.'), `${c}/${e} · ${f}/${g} = ${frac(c * f, e * g)}`], explanation: frac(N, D) };
}

function proportionB(d: Difficulty, r: Rng): GenOut {
  if (d <= 2) {
    const w = r.int(2, 8), days = r.int(3, 12), w2 = r.pick([2, 3, 4, 6, 8, 12].filter((x) => x !== w && (w * days) % x === 0));
    if (!w2) return proportionB(d, r);
    return { prompt: T(`${w} golemów buduje most w ${days} dni. W ile dni zbuduje go ${w2} golemów (pracujących w tym samym tempie)?`, `${w} golems build a bridge in ${days} days. How many days will it take ${w2} golems (working at the same pace)?`), answer: num((w * days) / w2, { unit: 'dni' }), steps: [T('Proporcjonalność odwrotna: liczba golemów × liczba dni = const', 'Inverse proportion: number of golems × number of days = const'), `${w} · ${days} = ${w * days}`, `${w * days} : ${w2} = ${(w * days) / w2}`], hints: [T('Więcej pracowników – mniej dni. To proporcjonalność odwrotna.', 'More workers – fewer days. This is inverse proportion.'), T(`Praca całkowita: ${w} · ${days} = ${w * days} „golemodni”`, `Total work: ${w} · ${days} = ${w * days} “golem-days”`)], explanation: T(`${(w * days) / w2} dni`, `${(w * days) / w2} days`) };
  }
  const a = r.int(2, 12), x1 = r.pick([2, 3, 4, 6]), y1 = a * 12 / x1, x2 = r.pick([2, 3, 4, 6, 8, 12].filter((x) => x !== x1));
  return { prompt: T(`Wielkości x i y są odwrotnie proporcjonalne. Dla x = ${x1} mamy y = ${fmt(y1)}. Oblicz y dla x = ${x2}.`, `x and y are inversely proportional. For x = ${x1} we have y = ${fmt(y1)}. Calculate y for x = ${x2}.`), answer: num((a * 12) / x2), steps: [`x · y = ${x1} · ${fmt(y1)} = ${a * 12}`, `y = ${a * 12} : ${x2} = ${fmt((a * 12) / x2)}`], hints: [T('Przy proporcjonalności odwrotnej iloczyn x·y jest stały.', 'In inverse proportion the product x·y is constant.'), `x · y = ${a * 12}`], explanation: `y = ${fmt((a * 12) / x2)}` };
}

function planimetry(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const rr = r.int(2, 12);
    if (r.chance(0.5)) return { prompt: T(`Oblicz pole koła o promieniu ${rr} cm. Wynik zapisz jako wielokrotność π.`, `Calculate the area of a circle with radius ${rr} cm. Write the result as a multiple of π.`), visual: { type: 'circle', r: rr, unit: 'cm' }, answer: { kind: 'fill', template: 'P = {0}π cm²', values: [rr * rr] }, steps: ['P = πr²', `P = π · ${rr}² = ${rr * rr}π cm²`], hints: [T('Pole koła: P = πr².', 'Area of a circle: A = πr².'), `${rr}² = ${rr * rr}`], explanation: `P = ${rr * rr}π cm²` };
    return { prompt: T(`Oblicz obwód okręgu o promieniu ${rr} cm. Wynik zapisz jako wielokrotność π.`, `Calculate the circumference of a circle with radius ${rr} cm. Write the result as a multiple of π.`), visual: { type: 'circle', r: rr, unit: 'cm' }, answer: { kind: 'fill', template: 'L = {0}π cm', values: [2 * rr] }, steps: ['L = 2πr', `L = 2π · ${rr} = ${2 * rr}π cm`], hints: [T('Obwód okręgu: L = 2πr.', 'Circumference: C = 2πr.'), `2 · ${rr} = ${2 * rr}`], explanation: `L = ${2 * rr}π cm` };
  }
  if (d === 2) {
    const a = r.int(1, 6) * 2;
    return { prompt: T(`Oblicz pole trójkąta równobocznego o boku ${a} cm.\nP = ▢√3 cm²`, `Calculate the area of an equilateral triangle with side ${a} cm.\nA = ▢√3 cm²`), answer: { kind: 'fill', template: 'P = {0}√3 cm²', values: [(a * a) / 4] }, steps: ['P = a²√3 / 4', `P = ${a * a}√3 / 4 = ${(a * a) / 4}√3 cm²`], hints: [T('Wzór: P = a²√3/4.', 'Formula: A = a²√3/4.'), `${a}² = ${a * a}`], explanation: `P = ${(a * a) / 4}√3 cm²` };
  }
  const rr = r.int(2, 6) * 2, alpha = r.pick([30, 45, 60, 90, 120, 180]);
  const coefv = (alpha / 360) * rr * rr;
  return { prompt: T(`Oblicz pole wycinka koła o promieniu ${rr} i kącie środkowym ${alpha}°. Wynik zapisz jako wielokrotność π.`, `Calculate the area of a circular sector with radius ${rr} and central angle ${alpha}°. Write the result as a multiple of π.`), answer: { kind: 'fill', template: 'P = {0}π', values: [coefv], tolerance: 0.01 }, steps: ['P = (α/360°) · πr²', `P = (${alpha}/360) · ${rr * rr}π = ${fmt(coefv)}π`], hints: [T('Wycinek to część koła proporcjonalna do kąta.', 'A sector is the part of the circle proportional to its angle.'), `${alpha}/360 = ${frac(alpha, 360)}`], explanation: `P = ${fmt(coefv)}π` };
}

function pythagorasB(d: Difficulty, r: Rng): GenOut {
  const tri = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
  const k = d === 1 ? 1 : r.int(1, 3);
  const [a, b, c] = tri.map((t) => t * k);
  if (d <= 2) return { prompt: T(`W trójkącie prostokątnym przeciwprostokątna ma ${c}, a jedna przyprostokątna ${a}. Oblicz drugą przyprostokątną.`, `In a right triangle the hypotenuse is ${c} and one leg is ${a}. Calculate the other leg.`), visual: { type: 'rightTriangle', a: String(a), b: 'b', c: String(c) }, answer: num(b), steps: ['b² = c² − a²', `b² = ${c * c} − ${a * a} = ${b * b}`, `b = ${b}`], hints: [T('Twierdzenie Pitagorasa: a² + b² = c².', 'Pythagorean theorem: a² + b² = c².'), `${c}² − ${a}² = ${b * b}`], explanation: `b = ${b}` };
  const s = r.int(2, 9);
  return { prompt: T(`Oblicz długość przekątnej kwadratu o boku ${s}.\nd = ▢√2`, `Calculate the length of the diagonal of a square with side ${s}.\nd = ▢√2`), answer: { kind: 'fill', template: 'd = {0}√2', values: [s] }, steps: ['d² = a² + a² = 2a²', `d = a√2 = ${s}√2`], hints: [T('Przekątna dzieli kwadrat na dwa trójkąty prostokątne.', 'The diagonal divides the square into two right triangles.'), 'd = a√2'], explanation: `d = ${s}√2` };
}

function stereometry(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(2, 8), h = r.int(2, 6) * 3;
    return { prompt: T(`Oblicz objętość ostrosłupa prawidłowego czworokątnego o krawędzi podstawy ${a} i wysokości ${h}.`, `Calculate the volume of a regular square pyramid with base edge ${a} and height ${h}.`), answer: num((a * a * h) / 3), steps: ['V = ⅓ · Pp · H', `Pp = ${a}² = ${a * a}`, `V = ⅓ · ${a * a} · ${h} = ${(a * a * h) / 3}`], hints: [T('Objętość ostrosłupa to ⅓ pola podstawy razy wysokość.', 'The volume of a pyramid is ⅓ of the base area times the height.'), `Pp = ${a * a}`], explanation: `V = ${(a * a * h) / 3}` };
  }
  if (d === 2) {
    const rr = r.int(1, 6), h = r.int(2, 10);
    return { prompt: T(`Oblicz objętość walca o promieniu podstawy ${rr} i wysokości ${h}. Wynik zapisz jako wielokrotność π.`, `Calculate the volume of a cylinder with base radius ${rr} and height ${h}. Write the result as a multiple of π.`), visual: { type: 'cylinder', r: rr, h, unit: '' }, answer: { kind: 'fill', template: 'V = {0}π', values: [rr * rr * h] }, steps: ['V = πr²H', `V = π · ${rr * rr} · ${h} = ${rr * rr * h}π`], hints: [T('Objętość walca: pole podstawy × wysokość.', 'Volume of a cylinder: base area × height.'), `πr² = ${rr * rr}π`], explanation: `V = ${rr * rr * h}π` };
  }
  if (r.chance(0.5)) {
    const rr = r.pick([3, 6]);
    return { prompt: T(`Oblicz objętość kuli o promieniu ${rr}. Wynik zapisz jako wielokrotność π.`, `Calculate the volume of a sphere with radius ${rr}. Write the result as a multiple of π.`), answer: { kind: 'fill', template: 'V = {0}π', values: [(4 * rr ** 3) / 3] }, steps: ['V = ⁴⁄₃πr³', `V = ⁴⁄₃ · ${rr ** 3}π = ${(4 * rr ** 3) / 3}π`], hints: [T('V kuli = 4/3 · π · r³', 'V of a sphere = 4/3 · π · r³'), `${rr}³ = ${rr ** 3}`], explanation: `V = ${(4 * rr ** 3) / 3}π` };
  }
  const rr = r.int(1, 6), h = r.int(1, 4) * 3;
  return { prompt: T(`Oblicz objętość stożka o promieniu ${rr} i wysokości ${h}. Wynik zapisz jako wielokrotność π.`, `Calculate the volume of a cone with radius ${rr} and height ${h}. Write the result as a multiple of π.`), answer: { kind: 'fill', template: 'V = {0}π', values: [(rr * rr * h) / 3] }, steps: ['V = ⅓πr²H', `V = ⅓ · ${rr * rr} · ${h} π = ${(rr * rr * h) / 3}π`], hints: [T('Stożek to ⅓ walca o tej samej podstawie i wysokości.', 'A cone is ⅓ of a cylinder with the same base and height.'), `r²H = ${rr * rr * h}`], explanation: `V = ${(rr * rr * h) / 3}π` };
}

function expressionsB(d: Difficulty, r: Rng): GenOut {
  const k = r.int(1, 9);
  if (d === 1) {
    const plus = r.chance(0.5);
    return { prompt: T(`Rozwiń wzór skróconego mnożenia:\n(x ${plus ? '+' : '−'} ${k})² = x² + ▢x + ▢`, `Expand using the special product formula:\n(x ${plus ? '+' : '−'} ${k})² = x² + ▢x + ▢`), answer: { kind: 'fill', template: 'x² + ({0})x + {1}', values: [plus ? 2 * k : -2 * k, k * k] }, steps: ['(a ± b)² = a² ± 2ab + b²', `(x ${plus ? '+' : '−'} ${k})² = x² ${plus ? '+' : '−'} ${2 * k}x + ${k * k}`], hints: ['(a ± b)² = a² ± 2ab + b²', `2 · x · ${k} = ${2 * k}x`], explanation: `x² ${plus ? '+' : '−'} ${2 * k}x + ${k * k}` };
  }
  if (d === 2) {
    const a = r.int(2, 5);
    const correct = `(${a}x − ${k})(${a}x + ${k})`;
    return { prompt: T(`Rozłóż na czynniki: ${a * a}x² − ${k * k}`, `Factorise: ${a * a}x² − ${k * k}`), answer: choice(r, correct, [`(${a}x − ${k})²`, `(${a * a}x − ${k})(x + ${k})`, `(${a}x + ${k})²`, `${a}(${a}x − ${k * k})`]), steps: ['a² − b² = (a − b)(a + b)', `${a * a}x² = (${a}x)², ${k * k} = ${k}²`, correct], hints: [T('To różnica kwadratów.', 'This is a difference of squares.'), `${a * a}x² = (${a}x)²`], explanation: correct };
  }
  const a = r.int(2, 4), b = nonZero(r, -5, 5), x = r.int(-3, 3);
  const val = (a * x + b) ** 2 - (a * x - b) ** 2;
  return { prompt: T(`Oblicz wartość wyrażenia (${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)})² − (${a}x ${b < 0 ? '+' : '−'} ${Math.abs(b)})² dla x = ${fmt(x)}.\n(wskazówka: najpierw uprość)`, `Evaluate (${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)})² − (${a}x ${b < 0 ? '+' : '−'} ${Math.abs(b)})² for x = ${fmt(x)}.\n(hint: simplify first)`), answer: num(val), steps: ['(p + q)² − (p − q)² = 4pq', `= 4 · ${a}x · ${fp(b)} = ${4 * a * b}x`, T(`Dla x = ${fmt(x)}: ${4 * a * b} · ${fp(x)} = ${fmt(val)}`, `For x = ${fmt(x)}: ${4 * a * b} · ${fp(x)} = ${fmt(val)}`)], hints: [T('Użyj wzorów skróconego mnożenia lub różnicy kwadratów.', 'Use the special product formulas or the difference of squares.'), T(`Po uproszczeniu: ${4 * a * b}x`, `After simplifying: ${4 * a * b}x`)], explanation: fmt(val) };
}

function linearEq(d: Difficulty, r: Rng): GenOut {
  const x = r.int(-8, 8);
  if (d === 1) {
    const a = nonZero(r, -9, 9), b = r.int(-20, 20);
    return { prompt: T(`Rozwiąż równanie: ${linearStr(a, b)} = ${fmt(a * x + b)}`, `Solve the equation: ${linearStr(a, b)} = ${fmt(a * x + b)}`), answer: num(x), steps: [`${a}x = ${fmt(a * x + b)} ${b < 0 ? '+ ' + -b : '− ' + b}`, `${a}x = ${fmt(a * x)}`, `x = ${fmt(x)}`], hints: [T('Przenieś wyraz wolny na prawą stronę.', 'Move the constant term to the right-hand side.'), `${a}x = ${fmt(a * x)}`], explanation: `x = ${fmt(x)}` };
  }
  if (d === 2) {
    const a = r.int(2, 6), b = r.int(2, 6);
    // x/a + x/b = c  -> choose x multiple of lcm
    const L = a * b / gcd(a, b), X = L * r.int(-3, 3) || L;
    const c = X / a + X / b;
    return { prompt: T(`Rozwiąż równanie: x/${a} + x/${b} = ${fmt(c)}`, `Solve the equation: x/${a} + x/${b} = ${fmt(c)}`), answer: num(X), steps: [T(`Mnożymy przez ${L}: ${L / a}x + ${L / b}x = ${fmt(c * L)}`, `Multiply by ${L}: ${L / a}x + ${L / b}x = ${fmt(c * L)}`), `${L / a + L / b}x = ${fmt(c * L)}`, `x = ${fmt(X)}`], hints: [T('Pomnóż obie strony przez wspólny mianownik.', 'Multiply both sides by the common denominator.'), T(`Wspólny mianownik: ${L}`, `Common denominator: ${L}`)], explanation: `x = ${fmt(X)}` };
  }
  const a = r.int(2, 5), b = r.int(1, 6), c = r.int(1, a - 1 || 1), e = r.int(1, 6);
  const rhs = a * (x - b) - c * (x + e);
  return { prompt: T(`Rozwiąż równanie: ${a}(x − ${b}) − ${c}(x + ${e}) = ${fmt(rhs)}`, `Solve the equation: ${a}(x − ${b}) − ${c}(x + ${e}) = ${fmt(rhs)}`), answer: num(x), steps: [`${a}x − ${a * b} − ${c}x − ${c * e} = ${fmt(rhs)}`, `${a - c}x = ${fmt(rhs + a * b + c * e)}`, `x = ${fmt(x)}`], hints: [T('Opuść nawiasy, uważając na znak minus przed nawiasem.', 'Expand the brackets, watching out for the minus sign in front of a bracket.'), `−${c}(x + ${e}) = −${c}x − ${c * e}`], explanation: `x = ${fmt(x)}` };
}

function inequalities(d: Difficulty, r: Rng): GenOut {
  const a = d === 1 ? r.int(2, 7) : nonZero(r, -7, 7), t = r.int(-6, 6), b = r.int(-10, 10);
  const sign = r.pick(['>', '<', '≥', '≤'] as const);
  const c = a * t + b;
  const flip = a < 0;
  const flipped: Record<string, string> = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };
  const finalSign = flip ? flipped[sign] : sign;
  const toInterval = (s: string, v: number) => s === '>' ? `x ∈ (${fmt(v)}; +∞)` : s === '≥' ? T(`x ∈ ⟨${fmt(v)}; +∞)`, `x ∈ [${fmt(v)}; +∞)`) : s === '<' ? `x ∈ (−∞; ${fmt(v)})` : T(`x ∈ (−∞; ${fmt(v)}⟩`, `x ∈ (−∞; ${fmt(v)}]`);
  const correct = toInterval(finalSign, t);
  return {
    prompt: T(`Rozwiąż nierówność: ${linearStr(a, b)} ${sign} ${fmt(c)}`, `Solve the inequality: ${linearStr(a, b)} ${sign} ${fmt(c)}`),
    answer: choice(r, correct, [toInterval(flipped[finalSign], t), toInterval(finalSign, -t), toInterval(finalSign === '>' ? '≥' : finalSign === '≥' ? '>' : finalSign === '<' ? '≤' : '<', t)]),
    steps: [`${a}x ${sign} ${fmt(c)} ${b < 0 ? '+ ' + -b : '− ' + b} = ${fmt(a * t)}`, flip ? T(`Dzielimy przez ${a} < 0 – zmieniamy zwrot nierówności: x ${finalSign} ${fmt(t)}`, `We divide by ${a} < 0 – the inequality sign flips: x ${finalSign} ${fmt(t)}`) : `x ${finalSign} ${fmt(t)}`, correct],
    hints: [T('Rozwiązuj jak równanie, ale przy dzieleniu przez liczbę ujemną zmień zwrot nierówności.', 'Solve it like an equation, but when dividing by a negative number flip the inequality sign.'), `${a}x ${sign} ${fmt(a * t)}`],
    explanation: correct,
  };
}

function systems(d: Difficulty, r: Rng): GenOut {
  const x = r.int(-5, 8), y = r.int(-5, 8);
  if (d === 1) {
    return { prompt: T(`Rozwiąż układ równań:\nx + y = ${x + y}\nx − y = ${x - y}`, `Solve the system of equations:\nx + y = ${x + y}\nx − y = ${x - y}`), answer: { kind: 'fill', template: 'x = {0},  y = {1}', values: [x, y] }, steps: [T(`Dodajemy równania: 2x = ${2 * x}, x = ${x}`, `Add the equations: 2x = ${2 * x}, x = ${x}`), `y = ${x + y} − ${fp(x)} = ${y}`], hints: [T('Dodaj równania stronami – y się zredukuje.', 'Add the equations side by side – y cancels out.'), `2x = ${2 * x}`], explanation: `x = ${x}, y = ${y}` };
  }
  const a = r.int(1, 4), b = nonZero(r, -4, 4), c = r.int(1, 4), e = nonZero(r, -4, 4);
  if (a * e - b * c === 0) return systems(d, r);
  const p = a * x + b * y, q = c * x + e * y;
  return { prompt: T(`Rozwiąż układ równań:\n${linearStr(a, 0)} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${fmt(p)}\n${linearStr(c, 0)} ${e < 0 ? '−' : '+'} ${Math.abs(e) === 1 ? '' : Math.abs(e)}y = ${fmt(q)}`, `Solve the system of equations:\n${linearStr(a, 0)} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${fmt(p)}\n${linearStr(c, 0)} ${e < 0 ? '−' : '+'} ${Math.abs(e) === 1 ? '' : Math.abs(e)}y = ${fmt(q)}`), answer: { kind: 'fill', template: 'x = {0},  y = {1}', values: [x, y] }, steps: [T(`Metoda wyznaczników: W = ${a}·${fp(e)} − ${fp(b)}·${c} = ${a * e - b * c}`, `Determinant method: W = ${a}·${fp(e)} − ${fp(b)}·${c} = ${a * e - b * c}`), `Wx = ${fp(p)}·${fp(e)} − ${fp(b)}·${fp(q)} = ${p * e - b * q}, x = ${x}`, `Wy = ${a}·${fp(q)} − ${fp(p)}·${c} = ${a * q - p * c}, y = ${y}`], hints: [T('Użyj metody przeciwnych współczynników lub podstawiania.', 'Use elimination or substitution.'), T(`Pomnóż pierwsze równanie przez ${c}, a drugie przez ${a} i odejmij.`, `Multiply the first equation by ${c} and the second by ${a}, then subtract.`)], explanation: `x = ${x}, y = ${y}` };
}

function linearFunc(d: Difficulty, r: Rng): GenOut {
  const a = nonZero(r, -3, 3), x0 = r.int(-4, 4), b = -a * x0;
  if (d === 1) {
    const bb = r.int(-5, 5);
    return { prompt: T(`Zaznacz punkt przecięcia wykresu funkcji f(x) = ${linearStr(a, bb)} z osią OY.`, `Mark the point where the graph of f(x) = ${linearStr(a, bb)} crosses the y-axis.`), answer: { kind: 'point', x: 0, y: bb, range: 6, curve: { type: 'linear', a, b: bb } }, steps: [T('Na osi OY x = 0.', 'On the y-axis x = 0.'), T(`f(0) = ${fmt(bb)}, punkt (0; ${fmt(bb)})`, `f(0) = ${fmt(bb)}, point (0; ${fmt(bb)})`)], hints: [T('Punkt na osi OY ma pierwszą współrzędną równą 0.', 'A point on the y-axis has first coordinate 0.'), T('Oblicz f(0).', 'Calculate f(0).')], explanation: `(0; ${fmt(bb)})` };
  }
  if (d === 2) {
    if (r.chance(0.5)) return { prompt: T(`Wyznacz miejsce zerowe funkcji f(x) = ${linearStr(a, b)}.`, `Find the zero of the function f(x) = ${linearStr(a, b)}.`), answer: num(x0), steps: [`${linearStr(a, b)} = 0`, `x = ${fmt(-b)} : ${fp(a)} = ${fmt(x0)}`], hints: [T('Miejsce zerowe to x, dla którego f(x) = 0.', 'The zero is the x for which f(x) = 0.'), `${a}x = ${fmt(-b)}`], explanation: `x₀ = ${fmt(x0)}` };
    const xq = r.int(-3, 3);
    if (Math.abs(a * xq + b) > 8) return linearFunc(d, r);
    return { prompt: T(`Zaznacz na wykresie punkt należący do wykresu f(x) = ${linearStr(a, b)}, którego pierwsza współrzędna wynosi ${fmt(xq)}.`, `Mark the point on the graph of f(x) = ${linearStr(a, b)} whose first coordinate is ${fmt(xq)}.`), answer: { kind: 'point', x: xq, y: a * xq + b, range: Math.max(6, Math.abs(a * xq + b) + 1) }, steps: [`f(${fmt(xq)}) = ${a}·${fp(xq)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(a * xq + b)}`], hints: [T('Oblicz wartość funkcji dla podanego x.', 'Calculate the value of the function for the given x.'), `f(${fmt(xq)}) = ?`], explanation: `(${fmt(xq)}; ${fmt(a * xq + b)})` };
  }
  const x1 = r.int(-4, 0), x2 = x1 + r.int(1, 4), k = nonZero(r, -3, 3), c0 = r.int(-3, 3);
  const y1 = k * x1 + c0, y2 = k * x2 + c0;
  return { prompt: T(`Prosta przechodzi przez punkty A = (${fmt(x1)}; ${fmt(y1)}) i B = (${fmt(x2)}; ${fmt(y2)}). Oblicz jej współczynnik kierunkowy a.`, `A line passes through A = (${fmt(x1)}; ${fmt(y1)}) and B = (${fmt(x2)}; ${fmt(y2)}). Calculate its slope a.`), answer: num(k), steps: ['a = (y₂ − y₁) / (x₂ − x₁)', `a = (${fmt(y2)} − ${fp(y1)}) / (${fmt(x2)} − ${fp(x1)}) = ${fmt(y2 - y1)} / ${x2 - x1} = ${fmt(k)}`], hints: [T('Współczynnik kierunkowy to iloraz przyrostu y przez przyrost x.', 'The slope is the change in y divided by the change in x.'), `Δy = ${fmt(y2 - y1)}`], explanation: `a = ${fmt(k)}` };
}

function quadratic(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.pick([1, -1, 2, -2]), p = r.int(-4, 4), q = r.int(-5, 5);
    const b = -2 * a * p, c = a * p * p + q;
    return { prompt: T(`Zaznacz wierzchołek paraboli f(x) = ${quadStr(a, b, c)}.`, `Mark the vertex of the parabola f(x) = ${quadStr(a, b, c)}.`), answer: { kind: 'point', x: p, y: q, range: 6, curve: { type: 'quadratic', a, b, c } }, steps: ['p = −b / 2a', `p = ${fmt(-b)} / ${2 * a} = ${fmt(p)}`, `q = f(p) = ${fmt(q)}`], hints: [T('Wierzchołek W = (p; q), p = −b/(2a).', 'Vertex V = (p; q), p = −b/(2a).'), `p = ${fmt(p)}`], explanation: T(`W = (${fmt(p)}; ${fmt(q)})`, `V = (${fmt(p)}; ${fmt(q)})`) };
  }
  let x1 = r.int(-6, 6), x2 = r.int(-6, 6);
  if (x1 > x2) [x1, x2] = [x2, x1];
  const b = -(x1 + x2), c = x1 * x2;
  if (d === 2) {
    if (x1 === x2) x2 = x1 + 1;
    const B = -(x1 + x2), C = x1 * x2, delta = B * B - 4 * C;
    return { prompt: T(`Rozwiąż równanie: ${quadStr(1, B, C)} = 0\nWpisz pierwiastki od mniejszego do większego.`, `Solve the equation: ${quadStr(1, B, C)} = 0\nEnter the roots from smaller to larger.`), answer: { kind: 'fill', template: 'x₁ = {0},  x₂ = {1}', values: [x1, x2] }, steps: [`Δ = ${fp(B)}² − 4·${fp(C)} = ${delta}`, `√Δ = ${Math.sqrt(delta)}`, `x₁ = (${fmt(-B)} − ${Math.sqrt(delta)}) / 2 = ${fmt(x1)}, x₂ = (${fmt(-B)} + ${Math.sqrt(delta)}) / 2 = ${fmt(x2)}`], hints: [T('Policz deltę: Δ = b² − 4ac.', 'Calculate the discriminant: Δ = b² − 4ac.'), `Δ = ${delta}`], explanation: `x₁ = ${fmt(x1)}, x₂ = ${fmt(x2)}` };
  }
  const a = r.pick([1, 2, 3]), A = a, B2 = a * b, C2 = a * c;
  const vx = -B2 / (2 * A), vy = A * vx * vx + B2 * vx + C2;
  return { prompt: T(`Jaka jest najmniejsza wartość funkcji f(x) = ${quadStr(A, B2, C2)}?`, `What is the smallest value of f(x) = ${quadStr(A, B2, C2)}?`), answer: num(vy), steps: [T('a > 0, więc minimum jest w wierzchołku.', 'a > 0, so the minimum is at the vertex.'), `p = −b/2a = ${fmt(vx)}`, `q = f(${fmt(vx)}) = ${fmt(vy)}`], hints: [T('Najmniejsza wartość to q – druga współrzędna wierzchołka.', 'The smallest value is q – the second coordinate of the vertex.'), `p = ${fmt(vx)}`], explanation: `min = ${fmt(vy)}` };
}

function trig(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const table: [string, string][] = [['sin 30°', '1/2'], ['cos 60°', '1/2'], ['tg 45°', '1'], ['sin 60°', '√3/2'], ['cos 45°', '√2/2'], ['tg 60°', '√3'], ['cos 30°', '√3/2'], ['tg 30°', '√3/3']].map(([q, v]) => [q.replace('tg', T('tg', 'tan')), v] as [string, string]);
    const [q, a] = r.pick(table);
    return { prompt: T(`Podaj wartość: ${q}`, `Give the value: ${q}`), answer: choice(r, a, ['1/2', '√3/2', '√2/2', '1', '√3', '√3/3'].filter((x) => x !== a)), steps: [`${q} = ${a}`], hints: [T('Przypomnij sobie trójkąt o kątach 30°, 60°, 90° lub 45°, 45°, 90°.', 'Recall the triangle with angles 30°, 60°, 90° or 45°, 45°, 90°.'), 'sin 30° = cos 60° = 1/2'], explanation: `${q} = ${a}` };
  }
  if (d === 2) {
    const tri = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    const fn = r.pick(['sin', 'cos', 'tg'] as const);
    const fnN = fn === 'tg' ? T('tg', 'tan') : fn;
    const val = fn === 'sin' ? [tri[0], tri[2]] : fn === 'cos' ? [tri[1], tri[2]] : [tri[0], tri[1]];
    return { prompt: T(`W trójkącie prostokątnym przyprostokątna naprzeciw kąta α ma ${tri[0]}, druga przyprostokątna ${tri[1]}, przeciwprostokątna ${tri[2]}. Oblicz ${fnN} α.\n(wpisz ułamek)`, `In a right triangle the leg opposite angle α is ${tri[0]}, the other leg is ${tri[1]}, the hypotenuse is ${tri[2]}. Calculate ${fnN} α.\n(type a fraction)`), visual: { type: 'rightTriangle', a: String(tri[0]), b: String(tri[1]), c: String(tri[2]), angle: 'α' }, answer: num(val[0] / val[1], { display: `${val[0]}/${val[1]}` }), steps: [fn === 'sin' ? T('sin α = przyprostokątna naprzeciw / przeciwprostokątna', 'sin α = opposite leg / hypotenuse') : fn === 'cos' ? T('cos α = przyprostokątna przy kącie / przeciwprostokątna', 'cos α = adjacent leg / hypotenuse') : T('tg α = przyprostokątna naprzeciw / przyprostokątna przy kącie', 'tan α = opposite leg / adjacent leg'), `${fnN} α = ${val[0]}/${val[1]}`], hints: [T('Przypomnij definicje funkcji trygonometrycznych w trójkącie prostokątnym.', 'Recall the definitions of trigonometric functions in a right triangle.'), fn === 'tg' ? T('tg = naprzeciw / przy', 'tan = opposite / adjacent') : T(`${fnN} – dzielimy przez przeciwprostokątną`, `${fnN} – divide by the hypotenuse`)], explanation: `${fnN} α = ${val[0]}/${val[1]}` };
  }
  const c = r.int(2, 10) * 2;
  return { prompt: T(`Przeciwprostokątna trójkąta prostokątnego ma ${c}, a jeden z kątów ostrych ma 30°. Oblicz długość przyprostokątnej leżącej naprzeciw kąta 30°.`, `The hypotenuse of a right triangle is ${c} and one acute angle is 30°. Calculate the length of the leg opposite the 30° angle.`), visual: { type: 'rightTriangle', a: '?', b: '', c: String(c), angle: '30°' }, answer: num(c / 2), steps: ['sin 30° = a / c', `a = c · sin 30° = ${c} · 1/2 = ${c / 2}`], hints: [T('Użyj sinusa kąta 30°.', 'Use the sine of 30°.'), 'sin 30° = 1/2'], explanation: `a = ${c / 2}` };
}

function sequences(d: Difficulty, r: Rng): GenOut {
  const a1 = r.int(-10, 15), rr = nonZero(r, -5, 7), n = r.int(8, 25);
  if (d === 1) return { prompt: T(`Ciąg arytmetyczny: a₁ = ${fmt(a1)}, r = ${fmt(rr)}. Oblicz a${String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('')}.`, `Arithmetic sequence: a₁ = ${fmt(a1)}, d = ${fmt(rr)}. Calculate a${String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('')}.`), answer: num(a1 + (n - 1) * rr), steps: ['aₙ = a₁ + (n − 1)·r', `a = ${fmt(a1)} + ${n - 1} · ${fp(rr)} = ${fmt(a1 + (n - 1) * rr)}`], hints: [T('Wzór na n-ty wyraz: aₙ = a₁ + (n − 1)r.', 'Formula for the n-th term: aₙ = a₁ + (n − 1)d.'), T(`(n − 1) · r = ${fmt((n - 1) * rr)}`, `(n − 1) · d = ${fmt((n - 1) * rr)}`)], explanation: fmt(a1 + (n - 1) * rr) };
  if (d === 2) {
    const N = r.int(5, 15), S = ((2 * a1 + (N - 1) * rr) * N) / 2;
    return { prompt: T(`Oblicz sumę ${N} początkowych wyrazów ciągu arytmetycznego, w którym a₁ = ${fmt(a1)}, r = ${fmt(rr)}.`, `Calculate the sum of the first ${N} terms of the arithmetic sequence with a₁ = ${fmt(a1)}, d = ${fmt(rr)}.`), answer: num(S), steps: ['Sₙ = (2a₁ + (n − 1)r) · n / 2', `S = (${2 * a1} + ${N - 1}·${fp(rr)}) · ${N} / 2 = ${fmt(S)}`], hints: [T('Użyj wzoru Sₙ = (a₁ + aₙ)·n/2.', 'Use the formula Sₙ = (a₁ + aₙ)·n/2.'), `aₙ = ${fmt(a1 + (N - 1) * rr)}`], explanation: `S = ${fmt(S)}` };
  }
  const g1 = r.int(1, 5) * r.pick([1, -1]), q = r.pick([2, 3, -2]), k = r.int(4, 6);
  return { prompt: T(`Ciąg geometryczny: a₁ = ${fmt(g1)}, q = ${fmt(q)}. Oblicz a${'₀₁₂₃₄₅₆₇₈₉'[k]}.`, `Geometric sequence: a₁ = ${fmt(g1)}, q = ${fmt(q)}. Calculate a${'₀₁₂₃₄₅₆₇₈₉'[k]}.`), answer: num(g1 * q ** (k - 1)), steps: ['aₙ = a₁ · qⁿ⁻¹', `a = ${fmt(g1)} · ${fp(q)}${sup(k - 1)} = ${fmt(g1)} · ${fmt(q ** (k - 1))} = ${fmt(g1 * q ** (k - 1))}`], hints: [T('Wzór: aₙ = a₁ · qⁿ⁻¹.', 'Formula: aₙ = a₁ · qⁿ⁻¹.'), `${fp(q)}${sup(k - 1)} = ${fmt(q ** (k - 1))}`], explanation: fmt(g1 * q ** (k - 1)) };
}

function logs(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const b = r.pick([2, 3, 5, 10]), e = r.int(1, b === 2 ? 7 : 4);
    return { prompt: T(`Oblicz: log${b === 10 ? '' : '₍' + b + '₎'} ${fmt(b ** e)}`, `Calculate: log${b === 10 ? '' : '₍' + b + '₎'} ${fmt(b ** e)}`), answer: num(e), steps: [`${b}${sup(e)} = ${fmt(b ** e)}`, T(`więc log = ${e}`, `so log = ${e}`)], hints: ['log_a b = c ⇔ aᶜ = b', T(`Do jakiej potęgi podnieść ${b}, by otrzymać ${fmt(b ** e)}?`, `To what power must ${b} be raised to get ${fmt(b ** e)}?`)], explanation: `${e}` };
  }
  if (d === 2) {
    const b = r.pick([2, 3]), e = r.int(1, 4);
    return { prompt: T(`Oblicz: log₍${b}₎ (1/${b ** e})`, `Calculate: log₍${b}₎ (1/${b ** e})`), answer: num(-e), steps: [`1/${b ** e} = ${b}${sup(-e)}`, `log₍${b}₎ ${b}${sup(-e)} = ${-e}`], hints: [T('Ułamek 1/aⁿ to a⁻ⁿ.', 'The fraction 1/aⁿ equals a⁻ⁿ.'), `1/${b ** e} = ${b}${sup(-e)}`], explanation: `${fmt(-e)}` };
  }
  const pairs = r.pick([[4, 25], [2, 50], [5, 20], [8, 125], [20, 50], [40, 25]]);
  const v = Math.log10(pairs[0] * pairs[1]);
  return { prompt: T(`Oblicz: log ${pairs[0]} + log ${pairs[1]}`, `Calculate: log ${pairs[0]} + log ${pairs[1]}`), answer: num(Math.round(v)), steps: ['log a + log b = log(a·b)', `log(${pairs[0]} · ${pairs[1]}) = log ${pairs[0] * pairs[1]} = ${Math.round(v)}`], hints: [T('Suma logarytmów o tej samej podstawie to logarytm iloczynu.', 'The sum of logarithms with the same base is the logarithm of the product.'), `${pairs[0]} · ${pairs[1]} = ${pairs[0] * pairs[1]}`], explanation: `${Math.round(v)}` };
}

function analytic(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const x1 = r.int(-5, 5), y1 = r.int(-5, 5), dx = 2 * r.int(-2, 2), dy = 2 * r.int(-2, 2);
    const x2 = x1 + dx, y2 = y1 + dy;
    if ((dx === 0 && dy === 0) || Math.abs(x2) > 6 || Math.abs(y2) > 6) return analytic(d, r);
    return { prompt: T(`Zaznacz środek odcinka o końcach A = (${fmt(x1)}; ${fmt(y1)}), B = (${fmt(x2)}; ${fmt(y2)}).`, `Mark the midpoint of the segment with endpoints A = (${fmt(x1)}; ${fmt(y1)}), B = (${fmt(x2)}; ${fmt(y2)}).`), answer: { kind: 'point', x: x1 + dx / 2, y: y1 + dy / 2, range: 6, curve: { type: 'points', pts: [[x1, y1], [x2, y2]] } }, steps: ['S = ((x_A + x_B)/2; (y_A + y_B)/2)', T(`S = (${fmt(x1 + dx / 2)}; ${fmt(y1 + dy / 2)})`, `M = (${fmt(x1 + dx / 2)}; ${fmt(y1 + dy / 2)})`)], hints: [T('Współrzędne środka to średnie współrzędnych końców.', 'The midpoint coordinates are the averages of the endpoint coordinates.'), T(`x_S = ${fmt(x1 + dx / 2)}`, `x_M = ${fmt(x1 + dx / 2)}`)], explanation: T(`S = (${fmt(x1 + dx / 2)}; ${fmt(y1 + dy / 2)})`, `M = (${fmt(x1 + dx / 2)}; ${fmt(y1 + dy / 2)})`) };
  }
  if (d === 2) {
    const tri = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]);
    const x1 = r.int(-6, 4), y1 = r.int(-6, 4), sx = r.pick([1, -1]), sy = r.pick([1, -1]);
    return { prompt: T(`Oblicz odległość punktów A = (${fmt(x1)}; ${fmt(y1)}) i B = (${fmt(x1 + sx * tri[0])}; ${fmt(y1 + sy * tri[1])}).`, `Calculate the distance between A = (${fmt(x1)}; ${fmt(y1)}) and B = (${fmt(x1 + sx * tri[0])}; ${fmt(y1 + sy * tri[1])}).`), answer: num(tri[2]), steps: ['|AB| = √((x₂ − x₁)² + (y₂ − y₁)²)', `= √(${tri[0] ** 2} + ${tri[1] ** 2}) = √${tri[2] ** 2} = ${tri[2]}`], hints: [T('Użyj wzoru na długość odcinka (Pitagoras).', 'Use the distance formula (Pythagoras).'), `Δx = ${sx * tri[0]}, Δy = ${sy * tri[1]}`], explanation: `|AB| = ${tri[2]}` };
  }
  const a = nonZero(r, -3, 3), b = r.int(-5, 5), px = r.int(-4, 4), py = r.int(-5, 5);
  const bb = py - a * px;
  return { prompt: T(`Prosta jest równoległa do y = ${linearStr(a, b)} i przechodzi przez punkt P = (${fmt(px)}; ${fmt(py)}). Wyznacz wyraz wolny b jej równania y = ${a === 1 ? '' : a === -1 ? '−' : fmt(a)}x + b.`, `A line is parallel to y = ${linearStr(a, b)} and passes through P = (${fmt(px)}; ${fmt(py)}). Find the constant term b of its equation y = ${a === 1 ? '' : a === -1 ? '−' : fmt(a)}x + b.`), answer: num(bb), steps: [T('Proste równoległe mają ten sam współczynnik kierunkowy.', 'Parallel lines have the same slope.'), `${fmt(py)} = ${fmt(a)} · ${fp(px)} + b`, `b = ${fmt(bb)}`], hints: [T('Podstaw współrzędne punktu do y = ax + b.', 'Substitute the point coordinates into y = ax + b.'), `${fmt(py)} = ${fmt(a * px)} + b`], explanation: `b = ${fmt(bb)}` };
}

function statsB(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const vals = Array.from({ length: 6 }, () => r.int(1, 20)).sort((a, b) => a - b);
    const med = (vals[2] + vals[3]) / 2;
    const shown = r.shuffle(vals);
    return { prompt: T(`Wyznacz medianę danych: ${shown.join(', ')}`, `Find the median of the data: ${shown.join(', ')}`), answer: num(med), steps: [T(`Porządkujemy: ${vals.join(', ')}`, `Sort: ${vals.join(', ')}`), T(`Parzysta liczba danych – średnia 3. i 4.: (${vals[2]} + ${vals[3]}) / 2 = ${fmt(med)}`, `Even number of values – mean of the 3rd and 4th: (${vals[2]} + ${vals[3]}) / 2 = ${fmt(med)}`)], hints: [T('Uporządkuj dane rosnąco.', 'Sort the data in ascending order.'), T('Przy parzystej liczbie danych mediana to średnia dwóch środkowych.', 'With an even number of values the median is the mean of the two middle ones.')], explanation: T(`Mediana = ${fmt(med)}`, `Median = ${fmt(med)}`) };
  }
  if (d === 2) {
    const grades = [2, 3, 4, 5, 6];
    const w = grades.map(() => r.int(0, 6));
    const total = w.reduce((a, b) => a + b, 0);
    if (total === 0) return statsB(d, r);
    const mean = round(grades.reduce((s, g, i) => s + g * w[i], 0) / total, 2);
    return { prompt: T('Tabela pokazuje oceny z testu w Akademii. Oblicz średnią ocen (z dokładnością do 0,01).', 'The table shows the test grades at the Academy (scale 2–6). Calculate the mean grade (to 0.01).'), visual: { type: 'table', head: [T('Ocena', 'Grade'), ...grades.map(String)], rows: [[T('Liczba uczniów', 'Number of students'), ...w]] }, answer: num(mean, { tol: 0.011 }), steps: [T(`Suma ocen: ${grades.map((g, i) => `${g}·${w[i]}`).join(' + ')} = ${grades.reduce((s, g, i) => s + g * w[i], 0)}`, `Sum of grades: ${grades.map((g, i) => `${g}·${w[i]}`).join(' + ')} = ${grades.reduce((s, g, i) => s + g * w[i], 0)}`), T(`Liczba uczniów: ${total}`, `Number of students: ${total}`), T(`Średnia ≈ ${fmt(mean)}`, `Mean ≈ ${fmt(mean)}`)], hints: [T('Średnia ważona: Σ(ocena · liczba) / liczba uczniów.', 'Weighted mean: Σ(grade · count) / number of students.'), T(`Liczba uczniów: ${total}`, `Number of students: ${total}`)], explanation: `≈ ${fmt(mean)}` };
  }
  // wariancja – dane o całkowitej średniej
  let vals: number[];
  do { vals = Array.from({ length: 5 }, () => r.int(1, 12)); } while (vals.reduce((a, b) => a + b, 0) % 5 !== 0);
  const m = vals.reduce((a, b) => a + b, 0) / 5;
  const v = vals.reduce((s, x) => s + (x - m) ** 2, 0) / 5;
  return { prompt: T(`Oblicz wariancję danych: ${vals.join(', ')}`, `Calculate the variance of the data: ${vals.join(', ')}`), answer: num(round(v, 2), { tol: 0.011 }), steps: [T(`Średnia: ${m}`, `Mean: ${m}`), T(`Kwadraty odchyleń: ${vals.map((x) => (x - m) ** 2).join(', ')}`, `Squared deviations: ${vals.map((x) => (x - m) ** 2).join(', ')}`), `σ² = ${vals.reduce((s, x) => s + (x - m) ** 2, 0)} / 5 = ${fmt(v)}`], hints: [T('σ² = średnia kwadratów odchyleń od średniej.', 'σ² = mean of the squared deviations from the mean.'), T(`Średnia = ${m}`, `Mean = ${m}`)], explanation: `σ² = ${fmt(v)}` };
}

function fact(n: number): number { return n <= 1 ? 1 : n * fact(n - 1); }
function C(n: number, k: number): number { return fact(n) / (fact(k) * fact(n - k)); }

function combinatorics(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(2, 6), b = r.int(2, 5), c = r.int(2, 4);
    return { prompt: T(`Mag ma ${a} szaty, ${b} kapelusze i ${c} różdżki. Na ile sposobów może się ubrać (szata + kapelusz + różdżka)?`, `A mage has ${a} robes, ${b} hats and ${c} wands. In how many ways can they get dressed (robe + hat + wand)?`), answer: num(a * b * c), steps: [T('Reguła mnożenia', 'Multiplication rule'), `${a} · ${b} · ${c} = ${a * b * c}`], hints: [T('Każdy wybór szaty można połączyć z każdym kapeluszem i różdżką.', 'Each choice of robe can be combined with every hat and wand.'), `${a} · ${b} = ${a * b}`], explanation: T(`${a * b * c} sposobów`, `${a * b * c} ways`) };
  }
  if (d === 2) {
    const n = r.int(3, 6);
    return { prompt: T(`Na ile sposobów można ustawić ${n} magów w rzędzie?`, `In how many ways can ${n} mages stand in a row?`), answer: num(fact(n)), steps: [T(`Permutacje: ${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' · ')} = ${fact(n)}`, `Permutations: ${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' · ')} = ${fact(n)}`)], hints: [T('Liczba permutacji n elementów to n!', 'The number of permutations of n elements is n!'), T(`Na pierwszym miejscu: ${n} możliwości, na drugim ${n - 1}…`, `First place: ${n} options, second: ${n - 1}…`)], explanation: `${n}! = ${fact(n)}` };
  }
  const n = r.int(5, 10), k = r.int(2, 3);
  return { prompt: T(`Z ${n} uczniów wybieramy ${k}-osobową drużynę (kolejność nie ma znaczenia). Ile jest możliwości?`, `From ${n} students we choose a team of ${k} (order does not matter). How many possibilities are there?`), answer: num(C(n, k)), steps: [`C(${n}, ${k}) = ${n}! / (${k}! · ${n - k}!)`, `= ${C(n, k)}`], hints: [T('To kombinacje – kolejność nie gra roli.', 'These are combinations – order does not matter.'), `C(n, k) = n! / (k!(n − k)!)`], explanation: `${C(n, k)}` };
}

function probabilityB(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const p = r.int(1, 9) / 10;
    return { prompt: T(`Prawdopodobieństwo zdarzenia A wynosi ${fmt(p)}. Oblicz prawdopodobieństwo zdarzenia przeciwnego A′.`, `The probability of event A is ${fmt(p)}. Calculate the probability of the complementary event A′.`), answer: num(round(1 - p, 2)), steps: ["P(A') = 1 − P(A)", `= 1 − ${fmt(p)} = ${fmt(1 - p)}`], hints: [T('Zdarzenia przeciwne sumują się do 1.', 'Complementary events add up to 1.'), `1 − ${fmt(p)}`], explanation: fmt(1 - p) };
  }
  if (d === 2) {
    const s = r.int(3, 11);
    let cnt = 0;
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) cnt++;
    return { prompt: T(`Rzucamy dwiema kostkami. Jakie jest prawdopodobieństwo, że suma oczek wyniesie ${s}?\n(wpisz ułamek)`, `We roll two dice. What is the probability that the sum is ${s}?\n(type a fraction)`), answer: num(cnt / 36, { display: frac(cnt, 36) }), steps: ['|Ω| = 6 · 6 = 36', T(`Sprzyjające pary: ${cnt}`, `Favourable pairs: ${cnt}`), `P = ${cnt}/36${gcd(cnt, 36) > 1 ? ' = ' + frac(cnt, 36) : ''}`], hints: [T('Wypisz wszystkie pary (a, b) o sumie ', 'List all pairs (a, b) with sum ') + s + '.', '|Ω| = 36'], explanation: `P = ${frac(cnt, 36)}` };
  }
  const w = r.int(2, 6), b = r.int(2, 6), n = w + b;
  const pv = (w / n) * ((w - 1) / (n - 1));
  return { prompt: T(`W urnie jest ${w} białych i ${b} czarnych kul. Losujemy dwie kule bez zwracania. Jakie jest prawdopodobieństwo, że obie będą białe?\n(wpisz ułamek)`, `An urn holds ${w} white and ${b} black balls. We draw two balls without replacement. What is the probability that both are white?\n(type a fraction)`), answer: num(pv, { display: frac(w * (w - 1), n * (n - 1)) }), steps: [`P = ${w}/${n} · ${w - 1}/${n - 1}`, `= ${w * (w - 1)}/${n * (n - 1)} = ${frac(w * (w - 1), n * (n - 1))}`], hints: [T('Użyj drzewka: najpierw biała, potem znów biała.', 'Use a tree diagram: first white, then white again.'), T(`Po pierwszym losowaniu zostaje ${w - 1} białych z ${n - 1} kul.`, `After the first draw there are ${w - 1} white balls out of ${n - 1}.`)], explanation: frac(w * (w - 1), n * (n - 1)) };
}

function optimization(d: Difficulty, r: Rng): GenOut {
  if (d <= 2) {
    const P = r.int(3, 15) * 4;
    return { prompt: T(`Mag ogradza prostokątny ogród płotem o długości ${P} m. Jakie największe pole może mieć ogród?`, `A mage fences a rectangular garden with ${P} m of fence. What is the largest possible area of the garden?`), answer: num((P / 4) ** 2, { unit: 'm²' }), steps: [T(`Boki: x i ${P / 2} − x, P(x) = x(${P / 2} − x)`, `Sides: x and ${P / 2} − x, A(x) = x(${P / 2} − x)`), T(`Maksimum w wierzchołku: x = ${P / 4}`, `Maximum at the vertex: x = ${P / 4}`), T(`P_max = ${P / 4}² = ${(P / 4) ** 2} m²`, `A_max = ${P / 4}² = ${(P / 4) ** 2} m²`)], hints: [T('Zapisz pole jako funkcję kwadratową jednego boku.', 'Write the area as a quadratic function of one side.'), T(`Wierzchołek: x = ${P / 4}`, `Vertex: x = ${P / 4}`)], explanation: T(`${(P / 4) ** 2} m² (kwadrat)`, `${(P / 4) ** 2} m² (a square)`) };
  }
  const b = r.int(4, 20) * 2, c = r.int(-50, 0);
  const x = b / 2, val = -x * x + b * x + c;
  return { prompt: T(`Zysk Gildii (w kryształach) przy produkcji x eliksirów opisuje funkcja Z(x) = −x² + ${b}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}. Jaki jest maksymalny zysk?`, `The Guild's profit (in crystals) from producing x elixirs is Z(x) = −x² + ${b}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}. What is the maximum profit?`), answer: num(val), steps: [`x_w = −b/2a = ${b}/2 = ${x}`, `Z(${x}) = −${x * x} + ${b * x} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${val}`], hints: [T('Maksimum funkcji kwadratowej z a < 0 jest w wierzchołku.', 'A quadratic function with a < 0 has its maximum at the vertex.'), `x = ${x}`], explanation: `Z_max = ${val}` };
}

export const CATEGORIES_B: CategoryDef[] = [
  { id: 'b_powers', name: T('Potęgi i notacja wykładnicza', 'Powers and scientific notation'), level: 'B', branch: 'arytmetyka', generate: powers },
  { id: 'b_roots', name: T('Pierwiastki', 'Roots'), level: 'B', branch: 'arytmetyka', generate: roots },
  { id: 'b_abs', name: T('Wartość bezwzględna', 'Absolute value'), level: 'B', branch: 'arytmetyka', generate: absValue },
  { id: 'b_percent', name: T('Procenty i punkty procentowe', 'Percentages and percentage points'), level: 'B', branch: 'ulamki', generate: percentB },
  { id: 'b_fractions', name: T('Działania na ułamkach', 'Operations on fractions'), level: 'B', branch: 'ulamki', generate: fractionsB },
  { id: 'b_proportion', name: T('Proporcjonalność', 'Proportionality'), level: 'B', branch: 'ulamki', generate: proportionB },
  { id: 'b_planimetry', name: T('Planimetria', 'Plane geometry'), level: 'B', branch: 'geometria', generate: planimetry },
  { id: 'b_pythagoras', name: T('Twierdzenie Pitagorasa', 'Pythagorean theorem'), level: 'B', branch: 'geometria', generate: pythagorasB },
  { id: 'b_stereometry', name: T('Stereometria', 'Solid geometry'), level: 'B', branch: 'geometria', generate: stereometry },
  { id: 'b_expressions', name: T('Wyrażenia algebraiczne', 'Algebraic expressions'), level: 'B', branch: 'algebra', generate: expressionsB },
  { id: 'b_linear_eq', name: T('Równania liniowe', 'Linear equations'), level: 'B', branch: 'algebra', generate: linearEq },
  { id: 'b_inequalities', name: T('Nierówności', 'Inequalities'), level: 'B', branch: 'algebra', generate: inequalities },
  { id: 'b_systems', name: T('Układy równań', 'Systems of equations'), level: 'B', branch: 'algebra', generate: systems },
  { id: 'b_linear_func', name: T('Funkcja liniowa', 'Linear function'), level: 'B', branch: 'funkcje', generate: linearFunc },
  { id: 'b_quadratic', name: T('Funkcja kwadratowa', 'Quadratic function'), level: 'B', branch: 'funkcje', generate: quadratic },
  { id: 'b_trig', name: T('Trygonometria', 'Trigonometry'), level: 'B', branch: 'analiza', generate: trig },
  { id: 'b_sequences', name: T('Ciągi', 'Sequences'), level: 'B', branch: 'analiza', generate: sequences },
  { id: 'b_logs', name: T('Logarytmy', 'Logarithms'), level: 'B', branch: 'analiza', generate: logs },
  { id: 'b_analytic', name: T('Geometria analityczna', 'Analytic geometry'), level: 'B', branch: 'geometria', generate: analytic },
  { id: 'b_stats', name: T('Statystyka', 'Statistics'), level: 'B', branch: 'statystyka', generate: statsB },
  { id: 'b_combinatorics', name: T('Kombinatoryka', 'Combinatorics'), level: 'B', branch: 'statystyka', generate: combinatorics },
  { id: 'b_probability', name: T('Prawdopodobieństwo', 'Probability'), level: 'B', branch: 'statystyka', generate: probabilityB },
  { id: 'b_optimization', name: T('Optymalizacja', 'Optimisation'), level: 'B', branch: 'funkcje', generate: optimization },
];
export { numDistractors as _nd };
