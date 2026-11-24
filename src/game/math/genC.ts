// ===== Generatory zadań – POZIOM C (technikum) =====
import type { CategoryDef, Difficulty, Rng } from '../types';
import { fmt, fp, frac, round } from './format';
import { choice, num, sort, type GenOut } from './helpers';
import { T } from '../i18n';

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

function arithC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const v = r.int(10000, 99999) / 1000, n = r.int(0, 2);
    return { prompt: T(`Zaokrąglij ${fmt(v, 3)} do ${n === 0 ? 'jedności' : n === 1 ? 'części dziesiątych' : 'części setnych'}.`, `Round ${fmt(v, 3)} to the nearest ${n === 0 ? 'whole number' : n === 1 ? 'tenth' : 'hundredth'}.`), answer: num(round(v, n)), steps: [T(`Patrzymy na cyfrę na ${n + 1}. miejscu po przecinku.`, `Look at the digit in decimal place ${n + 1}.`), T(`Wynik: ${fmt(round(v, n))}`, `Result: ${fmt(round(v, n))}`)], hints: [T('Jeśli następna cyfra ≥ 5 – zaokrąglamy w górę.', 'If the next digit is ≥ 5 – round up.'), T(`Następna cyfra: ${String(v.toFixed(3)).split('.')[1][n]}`, `Next digit: ${String(v.toFixed(3)).split('.')[1][n]}`)], explanation: fmt(round(v, n)) };
  }
  if (d === 2) {
    const m = r.int(11, 99) / 10;
    const prefixes: Record<string, [string, number]> = { '3': ['k (kilo)', 3], '6': ['M (mega)', 6], '-3': [T('m (mili)', 'm (milli)'), -3], '-6': [T('µ (mikro)', 'µ (micro)'), -6] };
    const key = r.pick(['3', '6', '-3', '-6']);
    const [pname, pe] = prefixes[key];
    const e = pe + r.int(-1, 2);
    const val = m * 10 ** e;
    const res = round(val / 10 ** pe, 6);
    return { prompt: T(`Rezystor ma opór ${fmt(m)} · 10${sup(e)} Ω. Zapisz ten opór z przedrostkiem ${pname}: ? ${pname[0]}Ω`, `A resistor has a resistance of ${fmt(m)} · 10${sup(e)} Ω. Write this resistance with the prefix ${pname}: ? ${pname[0]}Ω`), answer: num(res, { tol: Math.abs(res) * 1e-6 }), steps: [`${pname[0]} = 10${sup(pe)}`, `${fmt(m)} · 10${sup(e)} : 10${sup(pe)} = ${fmt(m)} · 10${sup(e - pe)} = ${fmt(res, 6)}`], hints: [T('Podziel wartość przez mnożnik przedrostka.', 'Divide the value by the prefix multiplier.'), T(`Wykładnik: ${e} − (${pe}) = ${e - pe}`, `Exponent: ${e} − (${pe}) = ${e - pe}`)], explanation: `${fmt(res, 6)} ${pname[0]}Ω` };
  }
  const a = r.int(120, 480) / 10, meas = round(a + r.pick([-1, 1]) * r.int(1, 9) / 10, 1);
  const err = round((Math.abs(meas - a) / a) * 100, 2);
  return { prompt: T(`Rzeczywista długość detalu to ${fmt(a)} mm, a zmierzono ${fmt(meas)} mm. Oblicz błąd względny pomiaru w % (z dokładnością do 0,01).`, `The real length of a part is ${fmt(a)} mm, and ${fmt(meas)} mm was measured. Calculate the relative measurement error in % (to 0.01).`), answer: num(err, { tol: 0.011, unit: '%' }), steps: [T(`Błąd bezwzględny: |${fmt(meas)} − ${fmt(a)}| = ${fmt(Math.abs(meas - a))} mm`, `Absolute error: |${fmt(meas)} − ${fmt(a)}| = ${fmt(Math.abs(meas - a))} mm`), T(`Błąd względny: ${fmt(Math.abs(meas - a))} / ${fmt(a)} · 100% ≈ ${fmt(err)}%`, `Relative error: ${fmt(Math.abs(meas - a))} / ${fmt(a)} · 100% ≈ ${fmt(err)}%`)], hints: ['δ = |x − x₀| / x₀ · 100%', `|x − x₀| = ${fmt(Math.abs(meas - a))}`], explanation: `≈ ${fmt(err)}%` };
}

function integersC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const t1 = r.int(-18, 5), t2 = t1 + r.int(3, 20);
    return { prompt: T(`W chłodni temperatura wzrosła z ${fmt(t1)}°C do ${fmt(t2)}°C. O ile stopni wzrosła?`, `In a cold store the temperature rose from ${fmt(t1)}°C to ${fmt(t2)}°C. By how many degrees did it rise?`), answer: num(t2 - t1, { unit: '°C' }), steps: [`${fmt(t2)} − ${fp(t1)} = ${t2 - t1}°C`], hints: [T('Odejmij temperaturę początkową od końcowej.', 'Subtract the starting temperature from the final one.'), T('Odjęcie liczby ujemnej to dodanie liczby przeciwnej.', 'Subtracting a negative number means adding its opposite.')], explanation: `${t2 - t1}°C` };
  }
  const saldo = r.int(-500, 800), ops = [r.int(-900, -100), r.int(100, 900), r.int(-400, -50)];
  const end = saldo + ops.reduce((a, b) => a + b, 0);
  return { prompt: T(`Saldo rachunku firmy wynosiło ${fmt(saldo)} zł. Kolejne operacje: ${ops.map((o) => (o > 0 ? '+' : '−') + fmt(Math.abs(o))).join(', ')} zł. Jakie jest saldo końcowe?`, `A company account balance was ${fmt(saldo)} zł. Transactions: ${ops.map((o) => (o > 0 ? '+' : '−') + fmt(Math.abs(o))).join(', ')} zł. What is the final balance?`), answer: num(end, { unit: 'zł' }), steps: [`${fmt(saldo)} ${ops.map((o) => (o > 0 ? '+ ' : '− ') + fmt(Math.abs(o))).join(' ')} = ${fmt(end)} zł`], hints: [T('Wpływy dodajemy, wydatki odejmujemy.', 'Add income, subtract expenses.'), T(`Suma operacji: ${fmt(ops.reduce((a, b) => a + b, 0))}`, `Sum of transactions: ${fmt(ops.reduce((a, b) => a + b, 0))}`)], explanation: `${fmt(end)} zł` };
}

function formulas(d: Difficulty, r: Rng): GenOut {
  const t = r.int(0, d === 1 ? 1 : 3);
  if (t === 0) { const U = r.pick([12, 24, 230]), I = r.int(1, 10) / 2; return { prompt: T(`Oblicz moc urządzenia: napięcie U = ${U} V, natężenie I = ${fmt(I)} A. (P = U · I)`, `Calculate the power of a device: voltage U = ${U} V, current I = ${fmt(I)} A. (P = U · I)`), answer: num(U * I, { unit: 'W' }), steps: ['P = U · I', `P = ${U} · ${fmt(I)} = ${fmt(U * I)} W`], hints: [T('Podstaw dane do wzoru.', 'Substitute the data into the formula.'), `${U} · ${fmt(I)}`], explanation: `${fmt(U * I)} W` }; }
  if (t === 1) { const v = r.int(4, 25) * 5, tt = r.int(1, 8) / 2; return { prompt: T(`Pojazd jedzie ze stałą prędkością ${v} km/h przez ${fmt(tt)} h. Jaką drogę pokona? (s = v · t)`, `A vehicle travels at a constant ${v} km/h for ${fmt(tt)} h. How far does it go? (s = v · t)`), answer: num(v * tt, { unit: 'km' }), steps: ['s = v · t', `s = ${v} · ${fmt(tt)} = ${fmt(v * tt)} km`], hints: [T('Droga = prędkość × czas.', 'Distance = speed × time.'), `${v} · ${fmt(tt)}`], explanation: `${fmt(v * tt)} km` }; }
  if (t === 2) { const R = r.pick([10, 20, 47, 100, 220]), I = r.int(1, 20) / 100; const U = round(R * I, 3); return { prompt: T(`Przez rezystor płynie prąd ${fmt(I)} A przy napięciu ${fmt(U)} V. Oblicz opór R (R = U / I).`, `A current of ${fmt(I)} A flows through a resistor at a voltage of ${fmt(U)} V. Calculate the resistance R (R = U / I).`), answer: num(R, { unit: 'Ω' }), steps: ['R = U / I', `R = ${fmt(U)} / ${fmt(I)} = ${R} Ω`], hints: [T('Prawo Ohma.', `Ohm's law.`), `${fmt(U)} : ${fmt(I)}`], explanation: `${R} Ω` }; }
  const rho = r.pick([[2.7, 'aluminium'], [7.8, T('stal', 'steel')], [8.9, T('miedź', 'copper')], [1.0, T('woda', 'water')]] as [number, string][]); const V = r.int(2, 30) * 10;
  return { prompt: T(`Gęstość materiału (${rho[1]}) wynosi ${fmt(rho[0])} g/cm³. Jaką masę ma element o objętości ${V} cm³? Podaj w gramach.`, `The density of the material (${rho[1]}) is ${fmt(rho[0])} g/cm³. What is the mass of a part with a volume of ${V} cm³? Give it in grams.`), answer: num(round(rho[0] * V, 2), { unit: 'g' }), steps: ['m = ρ · V', `m = ${fmt(rho[0])} · ${V} = ${fmt(rho[0] * V)} g`], hints: [T('Przekształć wzór ρ = m/V.', 'Rearrange the formula ρ = m/V.'), 'm = ρ · V'], explanation: `${fmt(rho[0] * V)} g` };
}

function finance(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const net = r.int(10, 200) * 10, vat = r.pick([23, 8, 5]);
    return { prompt: T(`Cena netto części wynosi ${fmt(net)} zł, stawka VAT ${vat}%. Oblicz cenę brutto.`, `The net price of a part is ${fmt(net)} zł, the VAT rate is ${vat}%. Calculate the gross price.`), answer: num(round(net * (1 + vat / 100), 2), { tol: 0.005, unit: 'zł' }), steps: [`VAT = ${vat}% · ${fmt(net)} = ${fmt(net * vat / 100)} zł`, T(`Brutto = ${fmt(net)} + ${fmt(net * vat / 100)} = ${fmt(net * (1 + vat / 100))} zł`, `Gross = ${fmt(net)} + ${fmt(net * vat / 100)} = ${fmt(net * (1 + vat / 100))} zł`)], hints: [T('Brutto = netto + VAT.', 'Gross = net + VAT.'), T(`Brutto = netto · ${fmt(1 + vat / 100)}`, `Gross = net · ${fmt(1 + vat / 100)}`)], explanation: `${fmt(net * (1 + vat / 100))} zł` };
  }
  if (d === 2) {
    const gross = r.int(10, 150) * 12.3;
    const net = round(gross / 1.23, 2);
    return { prompt: T(`Cena brutto usługi to ${fmt(gross)} zł (VAT 23%). Oblicz cenę netto.`, `The gross price of a service is ${fmt(gross)} zł (VAT 23%). Calculate the net price.`), answer: num(net, { tol: 0.011, unit: 'zł' }), steps: [T('Brutto = netto · 1,23', 'Gross = net · 1.23'), T(`Netto = ${fmt(gross)} : 1,23 = ${fmt(net)} zł`, `Net = ${fmt(gross)} : 1.23 = ${fmt(net)} zł`)], hints: [T('Nie odejmuj 23% od brutto! Podziel przez 1,23.', `Don't subtract 23% from the gross price! Divide by 1.23.`), T('netto = brutto / 1,23', 'net = gross / 1.23')], explanation: `${fmt(net)} zł` };
  }
  const cost = r.int(20, 200) * 5, m = r.pick([10, 15, 20, 25, 30, 40]), disc = r.pick([5, 10, 15, 20]);
  const price = cost * (1 + m / 100), after = round(price * (1 - disc / 100), 2);
  return { prompt: T(`Hurtownia kupuje towar za ${fmt(cost)} zł, dolicza marżę ${m}%, a następnie daje klientowi rabat ${disc}% od ceny z marżą. Ile zapłaci klient?`, `A wholesaler buys goods for ${fmt(cost)} zł, adds a ${m}% markup, and then gives the customer a ${disc}% discount on the marked-up price. How much will the customer pay?`), answer: num(after, { tol: 0.011, unit: 'zł' }), steps: [T(`Cena z marżą: ${fmt(cost)} · ${fmt(1 + m / 100)} = ${fmt(price)} zł`, `Price with markup: ${fmt(cost)} · ${fmt(1 + m / 100)} = ${fmt(price)} zł`), T(`Po rabacie: ${fmt(price)} · ${fmt(1 - disc / 100)} = ${fmt(after)} zł`, `After discount: ${fmt(price)} · ${fmt(1 - disc / 100)} = ${fmt(after)} zł`)], hints: [T('Najpierw dolicz marżę, potem odejmij rabat od nowej ceny.', 'First add the markup, then take the discount off the new price.'), T(`Cena z marżą: ${fmt(price)} zł`, `Price with markup: ${fmt(price)} zł`)], explanation: `${fmt(after)} zł` };
}

function interest(d: Difficulty, r: Rng): GenOut {
  const K = r.pick([2000, 5000, 8000, 10000, 20000]), p = r.pick([3, 4, 5, 6, 8]);
  if (d === 1) {
    const n = r.int(1, 4);
    return { prompt: T(`Lokata ${fmt(K)} zł na ${p}% rocznie, odsetki proste (bez kapitalizacji). Ile odsetek przyniesie po ${n} ${n === 1 ? 'roku' : 'latach'}?`, `A deposit of ${fmt(K)} zł at ${p}% per year, simple interest (no compounding). How much interest will it earn after ${n} ${n === 1 ? 'year' : 'years'}?`), answer: num(K * p / 100 * n, { unit: 'zł' }), steps: [T('Odsetki = K · p · n', 'Interest = K · p · n'), `${fmt(K)} · ${p / 100} · ${n} = ${fmt(K * p / 100 * n)} zł`], hints: [T('Odsetki proste – co roku tyle samo.', 'Simple interest – the same amount every year.'), T(`Jeden rok: ${fmt(K * p / 100)} zł`, `One year: ${fmt(K * p / 100)} zł`)], explanation: `${fmt(K * p / 100 * n)} zł` };
  }
  if (d === 2) {
    const tax = 0.19, gross = K * p / 100, net = round(gross * (1 - tax), 2);
    return { prompt: T(`Roczna lokata ${fmt(K)} zł na ${p}%. Od odsetek pobierany jest podatek 19%. Ile wynoszą odsetki netto?`, `A one-year deposit of ${fmt(K)} zł at ${p}%. A 19% tax is charged on the interest. How much is the net interest?`), answer: num(net, { tol: 0.011, unit: 'zł' }), steps: [T(`Odsetki brutto: ${fmt(gross)} zł`, `Gross interest: ${fmt(gross)} zł`), T(`Podatek: 19% · ${fmt(gross)} = ${fmt(gross * tax)} zł`, `Tax: 19% · ${fmt(gross)} = ${fmt(gross * tax)} zł`), T(`Netto: ${fmt(net)} zł`, `Net: ${fmt(net)} zł`)], hints: [T('Najpierw odsetki, potem odejmij 19% podatku.', 'First the interest, then subtract the 19% tax.'), T(`Odsetki brutto: ${fmt(gross)} zł`, `Gross interest: ${fmt(gross)} zł`)], explanation: `${fmt(net)} zł` };
  }
  const n = 3, res = round(K * (1 + p / 100) ** n, 2);
  return { prompt: T(`Kapitał ${fmt(K)} zł, ${p}% w skali roku, kapitalizacja roczna. Jaka będzie wartość po ${n} latach? (zaokrąglij do groszy)`, `Capital ${fmt(K)} zł, ${p}% per year, compounded annually. What will it be worth after ${n} years? (round to the nearest grosz, 0.01)`), answer: num(res, { tol: 0.011, unit: 'zł' }), steps: ['Kₙ = K(1 + p)ⁿ', `K₃ = ${fmt(K)} · ${fmt(1 + p / 100)}³ = ${fmt(res)} zł`], hints: [T('Procent składany.', 'Compound interest.'), `${fmt(1 + p / 100)}³ = ${fmt((1 + p / 100) ** 3, 6)}`], explanation: `${fmt(res)} zł` };
}

function efficiency(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const perH = r.int(4, 30) * 5, h = r.int(2, 8);
    return { prompt: T(`Maszyna produkuje ${perH} detali na godzinę. Ile wyprodukuje w ciągu ${h} h?`, `A machine produces ${perH} parts per hour. How many will it produce in ${h} h?`), answer: num(perH * h, { unit: 'szt.' }), steps: [`${perH} · ${h} = ${perH * h}`], hints: [T('Wydajność × czas.', 'Output rate × time.'), `${perH} · ${h}`], explanation: `${perH * h} szt.` };
  }
  if (d === 2) {
    const m = r.pick([2, 3, 4, 6]), t = r.pick([6, 8, 12, 24]), m2 = r.pick([2, 3, 4, 6, 8].filter((x) => x !== m && (m * t) % x === 0));
    if (!m2) return efficiency(d, r);
    return { prompt: T(`${m} drukarki 3D wykonują zamówienie w ${t} h. Ile godzin zajmie to ${m2} takim drukarkom?`, `${m} 3D printers complete an order in ${t} h. How many hours will it take ${m2} such printers?`), answer: num((m * t) / m2, { unit: 'h' }), steps: [T('Proporcjonalność odwrotna', 'Inverse proportion'), T(`${m} · ${t} = ${m * t} „drukarkogodzin”`, `${m} · ${t} = ${m * t} “printer-hours”`), `${m * t} : ${m2} = ${(m * t) / m2} h`], hints: [T('Więcej maszyn – krócej. Iloczyn maszyn i czasu jest stały.', 'More machines – less time. The product of machines and time is constant.'), `${m} · ${t} = ${m * t}`], explanation: `${(m * t) / m2} h` };
  }
  const a = r.pick([3, 4, 6]), b = r.pick([6, 12, 4].filter((x) => x !== a));
  const t = round((a * b) / (a + b), 4);
  return { prompt: T(`Pompa A napełnia zbiornik w ${a} h, a pompa B w ${b} h. W ile godzin napełnią go razem? (dokładność 0,01)`, `Pump A fills a tank in ${a} h, and pump B in ${b} h. How many hours will it take them together? (to 0.01)`), answer: num(round(t, 2), { tol: 0.011, unit: 'h' }), steps: [T(`Wydajności: 1/${a} i 1/${b} zbiornika na godzinę`, `Rates: 1/${a} and 1/${b} of the tank per hour`), T(`Razem: 1/${a} + 1/${b} = ${frac(a + b, a * b)}`, `Together: 1/${a} + 1/${b} = ${frac(a + b, a * b)}`), `t = ${frac(a * b, a + b)} ≈ ${fmt(t, 2)} h`], hints: [T('Dodaj wydajności godzinowe pomp.', 'Add the hourly rates of the pumps.'), `1/${a} + 1/${b} = ${frac(a + b, a * b)}`], explanation: `≈ ${fmt(t, 2)} h` };
}

function unitsC(d: Difficulty, r: Rng): GenOut {
  const t = r.int(0, 3);
  if (t === 0 || d === 1) { const v = r.pick([18, 36, 54, 72, 90, 108]); return { prompt: T(`Zamień prędkość ${v} km/h na m/s.`, `Convert the speed ${v} km/h to m/s.`), answer: num(v / 3.6, { unit: 'm/s' }), steps: ['1 km/h = 1000 m / 3600 s = 1/3,6 m/s', `${v} : 3,6 = ${fmt(v / 3.6)} m/s`], hints: [T('Podziel przez 3,6.', 'Divide by 3.6.'), '1 km = 1000 m, 1 h = 3600 s'], explanation: `${fmt(v / 3.6)} m/s` }; }
  if (t === 1) { const P = r.pick([500, 1000, 1500, 2000, 2500]), h = r.int(1, 6), price = r.pick([0.8, 1, 1.2]); const cost = round((P / 1000) * h * price, 2); return { prompt: T(`Urządzenie o mocy ${P} W pracuje ${h} h. Ile kosztuje zużyta energia przy cenie ${fmt(price)} zł za 1 kWh?`, `A device with a power of ${P} W runs for ${h} h. How much does the energy cost at ${fmt(price)} zł per 1 kWh?`), answer: num(cost, { tol: 0.005, unit: 'zł' }), steps: [T(`Energia: ${P / 1000} kW · ${h} h = ${fmt((P / 1000) * h)} kWh`, `Energy: ${P / 1000} kW · ${h} h = ${fmt((P / 1000) * h)} kWh`), T(`Koszt: ${fmt((P / 1000) * h)} · ${fmt(price)} = ${fmt(cost)} zł`, `Cost: ${fmt((P / 1000) * h)} · ${fmt(price)} = ${fmt(cost)} zł`)], hints: ['E = P · t (w kW i h).', `${P} W = ${fmt(P / 1000)} kW`], explanation: `${fmt(cost)} zł` }; }
  if (t === 2) { const gb = r.int(2, 30) * 0.5, speed = r.pick([10, 20, 25, 50, 100]); const sec = (gb * 8000) / speed; return { prompt: T(`Plik ma ${fmt(gb)} GB. Łącze ma przepustowość ${speed} Mb/s. Ile sekund potrwa pobieranie? (przyjmij 1 GB = 1000 MB, 1 B = 8 b)`, `A file is ${fmt(gb)} GB. The connection speed is ${speed} Mb/s. How many seconds will the download take? (assume 1 GB = 1000 MB, 1 B = 8 b)`), answer: num(sec, { unit: 's' }), steps: [`${fmt(gb)} GB = ${fmt(gb * 1000)} MB = ${fmt(gb * 8000)} Mb`, `${fmt(gb * 8000)} : ${speed} = ${fmt(sec)} s`], hints: [T('Zamień bajty na bity (× 8).', 'Convert bytes to bits (× 8).'), `${fmt(gb)} GB = ${fmt(gb * 8000)} Mb`], explanation: `${fmt(sec)} s` }; }
  const l = r.int(30, 90) / 10 * 10, km = r.int(2, 9) * 100, use = round((l / km) * 100, 2);
  return { prompt: T(`Samochód serwisowy zużył ${fmt(l)} l paliwa na trasie ${km} km. Jakie jest średnie zużycie na 100 km?`, `A service van used ${fmt(l)} l of fuel on a ${km} km route. What is the average consumption per 100 km?`), answer: num(use, { tol: 0.011, unit: 'l/100 km' }), steps: [`${fmt(l)} : ${km} · 100 = ${fmt(use)} l/100 km`], hints: [T('Oblicz zużycie na 1 km i pomnóż przez 100.', 'Calculate the consumption per 1 km and multiply by 100.'), `${fmt(l)} : ${km / 100}`], explanation: `${fmt(use)} l/100 km` };
}

function areaPractical(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(3, 8), b = r.int(2, 6), price = r.int(30, 120);
    return { prompt: T(`Podłoga warsztatu ma wymiary ${a} m × ${b} m. Wykładzina kosztuje ${price} zł/m². Ile kosztuje wykładzina na całą podłogę?`, `A workshop floor measures ${a} m × ${b} m. Flooring costs ${price} zł/m². How much does flooring for the whole floor cost?`), visual: { type: 'rect', w: a, h: b, unit: 'm' }, answer: num(a * b * price, { unit: 'zł' }), steps: [T(`Pole: ${a} · ${b} = ${a * b} m²`, `Area: ${a} · ${b} = ${a * b} m²`), T(`Koszt: ${a * b} · ${price} = ${a * b * price} zł`, `Cost: ${a * b} · ${price} = ${a * b * price} zł`)], hints: [T('Oblicz pole, potem pomnóż przez cenę za m².', 'Calculate the area, then multiply by the price per m².'), `P = ${a * b} m²`], explanation: `${a * b * price} zł` };
  }
  if (d === 2) {
    const L = r.int(4, 8), H = r.pick([2.5, 3]), win = r.int(1, 3), cover = r.pick([8, 10, 12]);
    const area = L * H - win * 1.5, cans = Math.ceil((area * 2) / (cover * 2.5));
    return { prompt: T(`Ścianę o długości ${L} m i wysokości ${fmt(H)} m z ${win} oknem/oknami (każde 1,5 m²) malujemy dwukrotnie. Puszka 2,5 l farby, 1 l wystarcza na ${cover} m². Ile puszek trzeba kupić?`, `A wall ${L} m long and ${fmt(H)} m high with ${win} window(s) (each 1.5 m²) is painted twice. A can holds 2.5 l of paint, 1 l covers ${cover} m². How many cans must be bought?`), answer: num(cans, { unit: 'puszek' }), steps: [T(`Powierzchnia: ${L}·${fmt(H)} − ${win}·1,5 = ${fmt(area)} m²`, `Surface: ${L}·${fmt(H)} − ${win}·1.5 = ${fmt(area)} m²`), T(`Dwie warstwy: ${fmt(area * 2)} m²`, `Two coats: ${fmt(area * 2)} m²`), T(`Farba: ${fmt(area * 2)} : ${cover} = ${fmt((area * 2) / cover)} l`, `Paint: ${fmt(area * 2)} : ${cover} = ${fmt((area * 2) / cover)} l`), T(`Puszki: ${fmt((area * 2) / cover)} : 2,5 = ${fmt((area * 2) / cover / 2.5)} → ${cans}`, `Cans: ${fmt((area * 2) / cover)} : 2.5 = ${fmt((area * 2) / cover / 2.5)} → ${cans}`)], hints: [T('Odejmij okna i pomnóż przez liczbę warstw.', 'Subtract the windows and multiply by the number of coats.'), T('Liczbę puszek zaokrąglamy w górę.', 'Round the number of cans up.')], explanation: T(`${cans} puszek`, `${cans} cans`) };
  }
  const W = r.int(2, 5), Ln = r.int(3, 6), tile = r.pick([20, 25, 50]);
  const n = Math.ceil((W * 100) / tile) * Math.ceil((Ln * 100) / tile);
  return { prompt: T(`Pomieszczenie ${W} m × ${Ln} m wykładamy kwadratowymi płytkami o boku ${tile} cm. Ile płytek potrzeba (bez zapasu)?`, `A room ${W} m × ${Ln} m is laid with square tiles with a side of ${tile} cm. How many tiles are needed (no spare)?`), answer: num(n, { unit: 'szt.' }), steps: [T(`Wzdłuż ${W} m: ${(W * 100) / tile} płytek`, `Along ${W} m: ${(W * 100) / tile} tiles`), T(`Wzdłuż ${Ln} m: ${(Ln * 100) / tile} płytek`, `Along ${Ln} m: ${(Ln * 100) / tile} tiles`), T(`Razem: ${n}`, `Total: ${n}`)], hints: [T('Zamień metry na centymetry.', 'Convert metres to centimetres.'), `${W} m = ${W * 100} cm`], explanation: T(`${n} płytek`, `${n} tiles`) };
}

function volumePractical(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const a = r.int(2, 6), b = r.int(2, 5), h = r.int(1, 3) / 10;
    return { prompt: T(`Wylewka betonowa ma wymiary ${a} m × ${b} m i grubość ${fmt(h * 100)} cm. Ile m³ betonu potrzeba?`, `A concrete slab measures ${a} m × ${b} m and is ${fmt(h * 100)} cm thick. How many m³ of concrete are needed?`), visual: { type: 'cuboid', a, b, c: h, unit: 'm' }, answer: num(round(a * b * h, 3), { unit: 'm³' }), steps: [`${fmt(h * 100)} cm = ${fmt(h)} m`, `V = ${a} · ${b} · ${fmt(h)} = ${fmt(a * b * h)} m³`], hints: [T('Wszystkie wymiary w metrach.', 'All dimensions in metres.'), `${fmt(h * 100)} cm = ${fmt(h)} m`], explanation: `${fmt(a * b * h)} m³` };
  }
  if (d === 2) {
    const a = r.int(2, 8) * 10, b = r.int(2, 6) * 10, c = r.int(3, 10) * 10;
    return { prompt: T(`Zbiornik prostopadłościenny ma wymiary wewnętrzne ${a} cm × ${b} cm × ${c} cm. Ile litrów mieści?`, `A cuboid tank has internal dimensions ${a} cm × ${b} cm × ${c} cm. How many litres does it hold?`), visual: { type: 'cuboid', a, b, c, unit: 'cm' }, answer: num((a * b * c) / 1000, { unit: 'l' }), steps: [`V = ${a}·${b}·${c} = ${fmt(a * b * c)} cm³`, `${fmt(a * b * c)} cm³ = ${fmt((a * b * c) / 1000)} l`], hints: ['1 l = 1000 cm³', `V = ${fmt(a * b * c)} cm³`], explanation: `${fmt((a * b * c) / 1000)} l` };
  }
  const rr = r.pick([0.5, 1, 1.5, 2]), h = r.int(2, 6);
  const V = round(Math.PI * rr * rr * h, 2);
  return { prompt: T(`Cylindryczny zbiornik na paliwo ma promień ${fmt(rr)} m i wysokość ${h} m. Oblicz jego objętość w m³ (π ≈ 3,14, wynik do 0,01).`, `A cylindrical fuel tank has a radius of ${fmt(rr)} m and a height of ${h} m. Calculate its volume in m³ (π ≈ 3.14, to 0.01).`), visual: { type: 'cylinder', r: rr, h, unit: 'm' }, answer: num(round(3.14 * rr * rr * h, 2), { tol: Math.max(0.02, V * 0.002), unit: 'm³' }), steps: ['V = πr²h', T(`V ≈ 3,14 · ${fmt(rr * rr)} · ${h} = ${fmt(3.14 * rr * rr * h)} m³`, `V ≈ 3.14 · ${fmt(rr * rr)} · ${h} = ${fmt(3.14 * rr * rr * h)} m³`)], hints: [T('Objętość walca: pole koła razy wysokość.', 'Volume of a cylinder: circle area times height.'), `r² = ${fmt(rr * rr)}`], explanation: `≈ ${fmt(3.14 * rr * rr * h)} m³` };
}

function pythagorasC(d: Difficulty, r: Rng): GenOut {
  const tri = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]);
  if (d <= 2) {
    const k = d === 1 ? 1 : 0.5;
    const [a, , c] = tri.map((t) => t * k);
    const b = tri[1] * k;
    return { prompt: T(`Drabina o długości ${fmt(c)} m oparta jest o ścianę. Jej dolny koniec jest ${fmt(a)} m od ściany. Na jakiej wysokości opiera się o ścianę?`, `A ladder ${fmt(c)} m long leans against a wall. Its foot is ${fmt(a)} m from the wall. At what height does it touch the wall?`), visual: { type: 'rightTriangle', a: fmt(a) + ' m', b: '?', c: fmt(c) + ' m' }, answer: num(b, { unit: 'm' }), steps: ['h² = c² − a²', `h² = ${fmt(c * c)} − ${fmt(a * a)} = ${fmt(b * b)}`, `h = ${fmt(b)} m`], hints: [T('Drabina, ściana i podłoga tworzą trójkąt prostokątny.', 'The ladder, wall and floor form a right triangle.'), `${fmt(c)}² − ${fmt(a)}² = ${fmt(b * b)}`], explanation: `${fmt(b)} m` };
  }
  const inch = 2.54, w = tri[1] * 4, h = tri[0] * 4, diag = tri[2] * 4;
  return { prompt: T(`Ekran ma szerokość ${w} cali i wysokość ${h} cali. Ile cm ma przekątna? (1 cal = 2,54 cm, wynik do 0,01)`, `A screen is ${w} inches wide and ${h} inches high. How many cm is its diagonal? (1 inch = 2.54 cm, to 0.01)`), answer: num(round(diag * inch, 2), { tol: 0.011, unit: 'cm' }), steps: [T(`d = √(${w}² + ${h}²) = ${diag} cali`, `d = √(${w}² + ${h}²) = ${diag} inches`), T(`${diag} · 2,54 = ${fmt(diag * inch)} cm`, `${diag} · 2.54 = ${fmt(diag * inch)} cm`)], hints: [T('Najpierw przekątna w calach z Pitagorasa.', 'First find the diagonal in inches using Pythagoras.'), T(`d = ${diag} cali`, `d = ${diag} inches`)], explanation: `${fmt(diag * inch)} cm` };
}

function equationsC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const fix = r.int(5, 20) * 10, per = r.int(5, 25) * 2, n = r.int(2, 12);
    return { prompt: T(`Serwis pobiera ${fix} zł za dojazd i ${per} zł za każdą godzinę pracy. Rachunek wyniósł ${fix + per * n} zł. Ile godzin trwała naprawa?`, `A repair service charges ${fix} zł for the call-out and ${per} zł for each hour of work. The bill was ${fix + per * n} zł. How many hours did the repair take?`), answer: num(n, { unit: 'h' }), steps: [`${fix} + ${per}x = ${fix + per * n}`, `${per}x = ${per * n}`, `x = ${n}`], hints: [T('Ułóż równanie: opłata stała + stawka · x = rachunek.', 'Set up the equation: fixed fee + rate · x = bill.'), `${per}x = ${per * n}`], explanation: `${n} h` };
  }
  const a = r.int(10, 40), diff = r.int(2, 15), total = a * 2 + diff;
  if (d === 2) return { prompt: T(`Dwie partie towaru ważą łącznie ${total} kg. Pierwsza jest o ${diff} kg cięższa od drugiej. Ile waży druga partia?`, `Two batches of goods weigh ${total} kg in total. The first is ${diff} kg heavier than the second. How much does the second batch weigh?`), answer: num(a, { unit: 'kg' }), steps: [`x + (x + ${diff}) = ${total}`, `2x = ${total - diff}`, `x = ${a} kg`], hints: [T('Oznacz masę drugiej partii przez x.', 'Let x be the mass of the second batch.'), `2x + ${diff} = ${total}`], explanation: `${a} kg` };
  const p = r.pick([20, 25, 40, 50]), x = r.int(4, 30) * 20;
  return { prompt: T(`Po podwyżce o ${p}% abonament kosztuje ${fmt(x * (1 + p / 100))} zł. Ile kosztował przed podwyżką?`, `After a ${p}% increase the subscription costs ${fmt(x * (1 + p / 100))} zł. How much did it cost before the increase?`), answer: num(x, { unit: 'zł' }), steps: [`${fmt(1 + p / 100)}x = ${fmt(x * (1 + p / 100))}`, `x = ${x} zł`], hints: [T('Nowa cena to (100 + p)% starej.', 'The new price is (100 + p)% of the old one.'), T(`Podziel przez ${fmt(1 + p / 100)}`, `Divide by ${fmt(1 + p / 100)}`)], explanation: `${x} zł` };
}

function systemsC(d: Difficulty, r: Rng): GenOut {
  const x = r.int(2, 15), y = r.int(2, 15);
  const p1 = r.int(2, 9) * 5, p2 = r.int(2, 9) * 5 + 5;
  if (d <= 2) {
    return { prompt: T(`Firma kupiła ${x + y} podzespołów dwóch rodzajów: po ${p1} zł i po ${p2} zł, płacąc razem ${p1 * x + p2 * y} zł. Ile kupiła podzespołów każdego rodzaju?`, `A company bought ${x + y} components of two types: at ${p1} zł and at ${p2} zł each, paying ${p1 * x + p2 * y} zł in total. How many of each type did it buy?`), answer: { kind: 'fill', template: 'po ' + p1 + T(' zł: {0} szt.,  po ', ' zł: {0} pcs,  at ') + p2 + T(' zł: {1} szt.', ' zł: {1} pcs'), values: [x, y] }, steps: [`x + y = ${x + y}`, `${p1}x + ${p2}y = ${p1 * x + p2 * y}`, T(`Podstawiamy x = ${x + y} − y: ${p1 * (x + y)} + ${p2 - p1}y = ${p1 * x + p2 * y}`, `Substitute x = ${x + y} − y: ${p1 * (x + y)} + ${p2 - p1}y = ${p1 * x + p2 * y}`), `y = ${y}, x = ${x}`], hints: [T('Ułóż układ: liczba sztuk i łączny koszt.', 'Set up a system: number of items and total cost.'), `${p2 - p1}y = ${p1 * x + p2 * y - p1 * (x + y)}`], explanation: `${x} i ${y}` };
  }
  const a = r.int(2, 5), b = r.int(1, 4), c = r.int(1, 4), e = r.int(2, 5);
  if (a * e - b * c === 0) return systemsC(d, r);
  return { prompt: T(`Linia A produkuje w ciągu godziny ${a} obudowy i ${c} płytki, linia B: ${b} obudowy i ${e} płytek. Ile godzin muszą pracować linie A i B, aby powstało dokładnie ${a * x + b * y} obudów i ${c * x + e * y} płytek?`, `Line A produces ${a} casings and ${c} boards per hour, line B: ${b} casings and ${e} boards. How many hours must lines A and B work to produce exactly ${a * x + b * y} casings and ${c * x + e * y} boards?`), answer: { kind: 'fill', template: 'A: {0} h,  B: {1} h', values: [x, y] }, steps: [`${a}x + ${b}y = ${a * x + b * y}`, `${c}x + ${e}y = ${c * x + e * y}`, `x = ${x}, y = ${y}`], hints: [T('x – godziny linii A, y – godziny linii B.', 'x – hours of line A, y – hours of line B.'), T('Ułóż dwa równania: dla obudów i dla płytek.', 'Set up two equations: one for casings and one for boards.')], explanation: `A: ${x} h, B: ${y} h` };
}

function costFunc(d: Difficulty, r: Rng): GenOut {
  const fixed = r.int(5, 40) * 100, unit = r.int(2, 20) * 5, price = unit + r.int(1, 10) * 5;
  if (d === 1) {
    const n = r.int(10, 200);
    return { prompt: T(`Koszt produkcji opisuje funkcja K(x) = ${fmt(fixed)} + ${unit}x (x – liczba sztuk). Oblicz koszt produkcji ${n} sztuk.`, `The production cost is K(x) = ${fmt(fixed)} + ${unit}x (x – number of items). Calculate the cost of producing ${n} items.`), answer: num(fixed + unit * n, { unit: 'zł' }), steps: [`K(${n}) = ${fmt(fixed)} + ${unit} · ${n} = ${fmt(fixed + unit * n)} zł`], hints: [T('Podstaw x do wzoru.', 'Substitute x into the formula.'), `${unit} · ${n} = ${unit * n}`], explanation: `${fmt(fixed + unit * n)} zł` };
  }
  if (d === 2) {
    const be = Math.ceil(fixed / (price - unit));
    return { prompt: T(`Koszty stałe: ${fmt(fixed)} zł, koszt jednostkowy: ${unit} zł, cena sprzedaży: ${price} zł za sztukę. Ile sztuk trzeba sprzedać, by przychód pokrył koszty (próg rentowności, zaokrąglij w górę)?`, `Fixed costs: ${fmt(fixed)} zł, unit cost: ${unit} zł, selling price: ${price} zł per item. How many items must be sold for revenue to cover costs (break-even point, round up)?`), answer: num(be, { unit: 'szt.' }), steps: [`${price}x ≥ ${fmt(fixed)} + ${unit}x`, `${price - unit}x ≥ ${fmt(fixed)}`, `x ≥ ${fmt(fixed / (price - unit), 2)} → ${be}`], hints: [T('Przychód = cena · x, koszt = stałe + jednostkowy · x.', 'Revenue = price · x, cost = fixed + unit · x.'), T(`Marża jednostkowa: ${price - unit} zł`, `Unit margin: ${price - unit} zł`)], explanation: `${be} szt.` };
  }
  const ka = r.int(1, 3), kb = r.int(1, 4), x1 = r.int(1, 3), y1 = kb + ka * x1;
  return { prompt: T(`Koszt K (w tysiącach zł) w zależności od liczby zleceń x opisuje funkcja K(x) = ${ka}x + ${kb}. Zaznacz punkt wykresu dla x = ${x1}.`, `The cost K (in thousands of zł) depending on the number of orders x is K(x) = ${ka}x + ${kb}. Mark the point of the graph for x = ${x1}.`), answer: { kind: 'point', x: x1, y: y1, range: Math.max(6, y1 + 1), curve: { type: 'linear', a: ka, b: kb } }, steps: [`K(${x1}) = ${ka} · ${x1} + ${kb} = ${y1}`], hints: [T('Oblicz wartość funkcji dla podanego x.', 'Calculate the value of the function for the given x.'), `K(${x1}) = ?`], explanation: `(${x1}; ${y1})` };
}

function estimate(d: Difficulty, r: Rng): GenOut {
  const items: [string, number, number][] = [[T('Kabel (m)', 'Cable (m)'), r.int(10, 50), r.pick([2.5, 3, 4.2])], [T('Gniazdko (szt.)', 'Socket (pcs)'), r.int(2, 10), r.pick([12, 15, 18])], [T('Puszka (szt.)', 'Box (pcs)'), r.int(2, 10), r.pick([3, 4.5])]];
  if (d >= 2) items.push([T('Robocizna (h)', 'Labour (h)'), r.int(2, 8), r.pick([60, 80, 100])]);
  const net = round(items.reduce((s, [, q, p]) => s + q * p, 0), 2);
  const vat = d === 3 ? 23 : 0;
  const total = round(net * (1 + vat / 100), 2);
  return { prompt: T(`Oblicz ${vat ? 'wartość brutto (VAT 23%)' : 'łączny koszt netto'} kosztorysu instalacji elektrycznej.`, `Calculate the ${vat ? 'gross value (VAT 23%)' : 'total net cost'} of the electrical installation estimate.`), visual: { type: 'table', head: [T('Pozycja', 'Item'), T('Ilość', 'Quantity'), T('Cena jedn. [zł]', 'Unit price [zł]')], rows: items.map(([n, q, p]) => [n, q, fmt(p)]) }, answer: num(total, { tol: 0.011, unit: 'zł' }), steps: [...items.map(([n, q, p]) => `${n}: ${q} · ${fmt(p)} = ${fmt(q * p)} zł`), T(`Netto: ${fmt(net)} zł`, `Net: ${fmt(net)} zł`), ...(vat ? [T(`Brutto: ${fmt(net)} · 1,23 = ${fmt(total)} zł`, `Gross: ${fmt(net)} · 1.23 = ${fmt(total)} zł`)] : [])], hints: [T('Wartość pozycji = ilość × cena jednostkowa.', 'Item value = quantity × unit price.'), T(`Pierwsza pozycja: ${fmt(items[0][1] * items[0][2])} zł`, `First item: ${fmt(items[0][1] * items[0][2])} zł`)], explanation: `${fmt(total)} zł` };
}

function trigC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const h = r.int(2, 9) * 10, L = h * r.int(8, 15);
    const pct = round((h / L) * 100, 2);
    return { prompt: T(`Podjazd dla wózków wznosi się na wysokość ${h} cm na długości poziomej ${L} cm. Oblicz nachylenie w procentach (tg α · 100%).`, `A wheelchair ramp rises ${h} cm over a horizontal length of ${L} cm. Calculate the gradient in percent (tan α · 100%).`), answer: num(pct, { tol: 0.011, unit: '%' }), steps: [T(`tg α = ${h} / ${L} = ${fmt(h / L, 4)}`, `tan α = ${h} / ${L} = ${fmt(h / L, 4)}`), T(`Nachylenie ≈ ${fmt(pct)}%`, `Gradient ≈ ${fmt(pct)}%`)], hints: [T('tg α = wysokość / długość pozioma.', 'tan α = height / horizontal length.'), `${h} : ${L}`], explanation: `≈ ${fmt(pct)}%` };
  }
  if (d === 2) {
    const ang = r.pick([30, 45, 60]), Lr = r.int(2, 8) * 2;
    const vals: Record<number, number> = { 30: 0.5, 45: Math.SQRT1_2, 60: Math.sqrt(3) / 2 };
    const h = round(Lr * vals[ang], 2);
    return { prompt: T(`Krokwie dachu mają długość ${Lr} m i są nachylone pod kątem ${ang}° do poziomu. Na jaką wysokość wznosi się dach? (wynik do 0,01 m)`, `The roof rafters are ${Lr} m long and inclined at ${ang}° to the horizontal. How high does the roof rise? (to 0.01 m)`), visual: { type: 'rightTriangle', a: 'h', b: '', c: `${Lr} m`, angle: `${ang}°` }, answer: num(h, { tol: 0.011, unit: 'm' }), steps: [`h = ${Lr} · sin ${ang}°`, `h ≈ ${Lr} · ${fmt(vals[ang], 4)} = ${fmt(h)} m`], hints: [T('Wysokość leży naprzeciw kąta nachylenia – użyj sinusa.', 'The height is opposite the angle of inclination – use sine.'), `sin ${ang}° ≈ ${fmt(vals[ang], 4)}`], explanation: `≈ ${fmt(h)} m` };
  }
  const tri = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
  return { prompt: T(`Tor transportowy ma długość ${tri[2]} m i wznosi się o ${tri[0]} m. Podaj cos α kąta nachylenia toru do poziomu (wpisz ułamek).`, `A conveyor track is ${tri[2]} m long and rises ${tri[0]} m. Give cos α of the track's angle to the horizontal (type a fraction).`), visual: { type: 'rightTriangle', a: `${tri[0]} m`, b: '', c: `${tri[2]} m`, angle: 'α' }, answer: num(tri[1] / tri[2], { display: `${tri[1]}/${tri[2]}` }), steps: [T(`Rzut poziomy: √(${tri[2]}² − ${tri[0]}²) = ${tri[1]} m`, `Horizontal projection: √(${tri[2]}² − ${tri[0]}²) = ${tri[1]} m`), `cos α = ${tri[1]}/${tri[2]}`], hints: [T('Najpierw oblicz długość poziomą z Pitagorasa.', 'First calculate the horizontal length using Pythagoras.'), `√(${tri[2] ** 2} − ${tri[0] ** 2}) = ${tri[1]}`], explanation: `cos α = ${tri[1]}/${tri[2]}` };
}

function sequencesC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const V = r.int(10, 60) * 1000, years = r.pick([4, 5, 8, 10]), n = r.int(1, years - 1);
    const val = V - (V / years) * n;
    return { prompt: T(`Maszyna za ${fmt(V)} zł jest amortyzowana liniowo przez ${years} lat. Jaka będzie jej wartość księgowa po ${n} latach?`, `A machine bought for ${fmt(V)} zł is depreciated linearly over ${years} years. What will its book value be after ${n} years?`), answer: num(val, { unit: 'zł' }), steps: [T(`Roczny odpis: ${fmt(V)} : ${years} = ${fmt(V / years)} zł`, `Annual write-off: ${fmt(V)} : ${years} = ${fmt(V / years)} zł`), T(`Po ${n} latach: ${fmt(V)} − ${n} · ${fmt(V / years)} = ${fmt(val)} zł`, `After ${n} years: ${fmt(V)} − ${n} · ${fmt(V / years)} = ${fmt(val)} zł`)], hints: [T('Amortyzacja liniowa – co roku ten sam odpis (ciąg arytmetyczny).', 'Linear depreciation – the same write-off every year (arithmetic sequence).'), T(`Odpis roczny: ${fmt(V / years)} zł`, `Annual write-off: ${fmt(V / years)} zł`)], explanation: `${fmt(val)} zł` };
  }
  if (d === 2) {
    const a1 = r.int(100, 300), rr = r.int(5, 30), n = r.int(6, 12);
    const S = ((2 * a1 + (n - 1) * rr) * n) / 2;
    return { prompt: T(`Produkcja w pierwszym miesiącu wyniosła ${a1} szt., a w każdym kolejnym wzrastała o ${rr} szt. Ile sztuk wyprodukowano łącznie w ciągu ${n} miesięcy?`, `Output in the first month was ${a1} pcs, and in each following month it grew by ${rr} pcs. How many items were produced in total over ${n} months?`), answer: num(S, { unit: 'szt.' }), steps: [T('Ciąg arytmetyczny, Sₙ = (2a₁ + (n − 1)r) · n / 2', 'Arithmetic sequence, Sₙ = (2a₁ + (n − 1)d) · n / 2'), `S = (${2 * a1} + ${(n - 1) * rr}) · ${n} / 2 = ${fmt(S)}`], hints: [T('To suma ciągu arytmetycznego.', 'This is the sum of an arithmetic sequence.'), `a${n} = ${a1 + (n - 1) * rr}`], explanation: `${fmt(S)} szt.` };
  }
  const V = r.int(20, 80) * 1000, p = r.pick([10, 20, 25]), n = r.int(2, 3);
  const val = round(V * (1 - p / 100) ** n, 2);
  return { prompt: T(`Wartość serwera ${fmt(V)} zł spada co roku o ${p}% (degresywnie). Jaka będzie po ${n} latach?`, `A server worth ${fmt(V)} zł loses ${p}% of its value every year (declining balance). What will it be worth after ${n} years?`), answer: num(val, { tol: 0.011, unit: 'zł' }), steps: [T('Ciąg geometryczny: q = ', 'Geometric sequence: q = ') + fmt(1 - p / 100), `${fmt(V)} · ${fmt(1 - p / 100)}^${n} = ${fmt(val)} zł`], hints: [T('Co roku wartość mnożymy przez (1 − p).', 'Each year multiply the value by (1 − p).'), `q = ${fmt(1 - p / 100)}`], explanation: `${fmt(val)} zł` };
}

function logsC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const e = r.int(-3, 6);
    return { prompt: T(`Oblicz: log ${fmt(10 ** e, 4)}`, `Calculate: log ${fmt(10 ** e, 4)}`), answer: num(e), steps: [`${fmt(10 ** e, 4)} = 10^${e}`, `log 10^${e} = ${e}`], hints: [T('log x to wykładnik potęgi 10.', 'log x is the exponent of the power of 10.'), `10^? = ${fmt(10 ** e, 4)}`], explanation: `${e}` };
  }
  if (d === 2) {
    const k = r.int(1, 6);
    return { prompt: T(`Poziom natężenia dźwięku L = 10 · log(I / I₀) dB. Natężenie dźwięku maszyny jest 10^${k} razy większe od progowego I₀. Ile decybeli wynosi L?`, `Sound level L = 10 · log(I / I₀) dB. The sound intensity of a machine is 10^${k} times the threshold I₀. How many decibels is L?`), answer: num(10 * k, { unit: 'dB' }), steps: [`L = 10 · log 10^${k}`, `L = 10 · ${k} = ${10 * k} dB`], hints: ['log 10ᵏ = k', `log 10^${k} = ${k}`], explanation: `${10 * k} dB` };
  }
  const h = r.int(1, 6);
  return { prompt: T(`pH roztworu obliczamy ze wzoru pH = −log[H⁺]. Stężenie jonów wodorowych wynosi 10^(−${h}) mol/dm³. Podaj pH.`, `The pH of a solution is pH = −log[H⁺]. The hydrogen ion concentration is 10^(−${h}) mol/dm³. Give the pH.`), answer: num(h), steps: [`pH = −log 10^(−${h})`, `= −(−${h}) = ${h}`], hints: ['log 10ᵏ = k', `log 10^(−${h}) = −${h}`], explanation: `pH = ${h}` };
}

function functionsC(d: Difficulty, r: Rng): GenOut {
  const a = r.int(1, 2), b = r.int(0, 2);
  if (d <= 2) {
    const x = r.int(0, 3);
    return { prompt: T(`Opłata za transfer danych to f(x) = ${a}x + ${b} (zł, x – GB ponad limit). Zaznacz na wykresie punkt dla x = ${x}.`, `The data transfer fee is f(x) = ${a}x + ${b} (zł, x – GB over the limit). Mark the point on the graph for x = ${x}.`), answer: { kind: 'point', x, y: a * x + b, range: Math.max(6, a * x + b + 1), curve: { type: 'linear', a, b } }, steps: [`f(${x}) = ${a}·${x} + ${b} = ${a * x + b}`], hints: [T('Oblicz wartość funkcji.', 'Calculate the value of the function.'), `f(${x}) = ?`], explanation: `(${x}; ${a * x + b})` };
  }
  const y = r.int(b + a, b + a * 5);
  const xv = (y - b) / a;
  if (!Number.isInteger(xv)) return functionsC(d, r);
  return { prompt: T(`Opłata f(x) = ${a}x + ${b} zł wyniosła ${y} zł. Ile GB ponad limit zużyto?`, `The fee f(x) = ${a}x + ${b} zł came to ${y} zł. How many GB over the limit were used?`), answer: num(xv, { unit: 'GB' }), steps: [`${a}x + ${b} = ${y}`, `x = ${xv}`], hints: [T('Rozwiąż równanie f(x) = ', 'Solve the equation f(x) = ') + y, `${a}x = ${y - b}`], explanation: `${xv} GB` };
}

function statsC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const vals = Array.from({ length: 5 }, () => r.int(80, 120));
    const sum = vals.reduce((a, b) => a + b, 0);
    return { prompt: T(`Dzienna produkcja w ciągu tygodnia: ${vals.join(', ')} szt. Oblicz średnią (do 0,01).`, `Daily output during a week: ${vals.join(', ')} pcs. Calculate the mean (to 0.01).`), answer: num(round(sum / 5, 2), { tol: 0.011 }), steps: [T(`Suma: ${sum}`, `Sum: ${sum}`), T(`Średnia: ${sum} : 5 = ${fmt(sum / 5)}`, `Mean: ${sum} : 5 = ${fmt(sum / 5)}`)], hints: [T('Dodaj wartości i podziel przez ich liczbę.', 'Add the values and divide by how many there are.'), T(`Suma = ${sum}`, `Sum = ${sum}`)], explanation: fmt(sum / 5) };
  }
  if (d === 2) {
    const prices = [r.int(10, 20), r.int(21, 35), r.int(36, 50)], qty = [r.int(5, 30), r.int(5, 30), r.int(5, 30)];
    const tq = qty.reduce((a, b) => a + b, 0), w = round(prices.reduce((s, p, i) => s + p * qty[i], 0) / tq, 2);
    return { prompt: T('Magazyn przyjął trzy dostawy tego samego materiału. Oblicz średnią ważoną cenę jednostkową (do 0,01 zł).', 'A warehouse received three deliveries of the same material. Calculate the weighted average unit price (to 0.01 zł).'), visual: { type: 'table', head: [T('Dostawa', 'Delivery'), T('Ilość [szt.]', 'Quantity [pcs]'), T('Cena [zł]', 'Price [zł]')], rows: prices.map((p, i) => [`#${i + 1}`, qty[i], p]) }, answer: num(w, { tol: 0.011, unit: 'zł' }), steps: [T(`Wartość: ${prices.map((p, i) => `${p}·${qty[i]}`).join(' + ')} = ${prices.reduce((s, p, i) => s + p * qty[i], 0)} zł`, `Value: ${prices.map((p, i) => `${p}·${qty[i]}`).join(' + ')} = ${prices.reduce((s, p, i) => s + p * qty[i], 0)} zł`), T(`Ilość: ${tq}`, `Quantity: ${tq}`), T(`Średnia ważona ≈ ${fmt(w)} zł`, `Weighted mean ≈ ${fmt(w)} zł`)], hints: [T('Średnia ważona = łączna wartość / łączna ilość.', 'Weighted mean = total value / total quantity.'), T(`Łączna ilość: ${tq}`, `Total quantity: ${tq}`)], explanation: `≈ ${fmt(w)} zł` };
  }
  const vals = Array.from({ length: 7 }, () => r.int(10, 60));
  const s = vals.slice().sort((a, b) => a - b);
  return { prompt: T(`Czasy obsługi zgłoszeń (min): ${vals.join(', ')}. Wyznacz rozstęp (max − min).`, `Ticket handling times (min): ${vals.join(', ')}. Find the range (max − min).`), answer: num(s[6] - s[0], { unit: 'min' }), steps: [`Max: ${s[6]}, min: ${s[0]}`, T(`Rozstęp: ${s[6] - s[0]}`, `Range: ${s[6] - s[0]}`)], hints: [T('Znajdź największą i najmniejszą wartość.', 'Find the largest and the smallest value.'), T(`Uporządkowane: ${s.join(', ')}`, `Sorted: ${s.join(', ')}`)], explanation: `${s[6] - s[0]} min` };
}

function probabilityC(d: Difficulty, r: Rng): GenOut {
  if (d === 1) {
    const total = r.pick([50, 100, 200, 250]), bad = r.int(1, 12);
    return { prompt: T(`W partii ${total} czujników jest ${bad} wadliwych. Losujemy jeden. Jakie jest prawdopodobieństwo, że będzie sprawny? (ułamek lub liczba dziesiętna)`, `A batch of ${total} sensors contains ${bad} faulty ones. We pick one. What is the probability that it works? (fraction or decimal)`), answer: num((total - bad) / total, { display: frac(total - bad, total) }), steps: [T(`Sprawnych: ${total - bad}`, `Working: ${total - bad}`), `P = ${total - bad}/${total}`], hints: [T('P = sprzyjające / wszystkie.', 'P = favourable / all.'), T(`Sprawnych: ${total} − ${bad}`, `Working: ${total} − ${bad}`)], explanation: frac(total - bad, total) };
  }
  if (d === 2) {
    const p = r.pick([0.1, 0.05, 0.2]), q = r.pick([0.1, 0.05, 0.02]);
    const ok = round((1 - p) * (1 - q), 4);
    return { prompt: T(`Urządzenie ma dwa niezależne podzespoły. Pierwszy psuje się z prawdopodobieństwem ${fmt(p)}, drugi z ${fmt(q)}. Jakie jest prawdopodobieństwo, że oba działają?`, `A device has two independent components. The first fails with probability ${fmt(p)}, the second with ${fmt(q)}. What is the probability that both work?`), answer: num(ok, { tol: 0.0001 }), steps: [T(`P(działa 1.) = ${fmt(1 - p)}, P(działa 2.) = ${fmt(1 - q)}`, `P(1st works) = ${fmt(1 - p)}, P(2nd works) = ${fmt(1 - q)}`), `P = ${fmt(1 - p)} · ${fmt(1 - q)} = ${fmt(ok)}`], hints: [T('Zdarzenia niezależne – mnożymy prawdopodobieństwa.', 'Independent events – multiply the probabilities.'), `1 − ${fmt(p)} = ${fmt(1 - p)}`], explanation: fmt(ok) };
  }
  const p = r.pick([0.1, 0.2]), n = 3;
  const none = round((1 - p) ** n, 4), atLeast = round(1 - none, 4);
  return { prompt: T(`Każda z ${n} niezależnych kontroli wykrywa usterkę z prawdopodobieństwem ${fmt(p)}. Jakie jest prawdopodobieństwo, że co najmniej jedna kontrola ją wykryje? (do 0,001)`, `Each of ${n} independent inspections detects a fault with probability ${fmt(p)}. What is the probability that at least one inspection detects it? (to 0.001)`), answer: num(atLeast, { tol: 0.0011 }), steps: [T(`P(żadna) = ${fmt(1 - p)}³ = ${fmt(none, 4)}`, `P(none) = ${fmt(1 - p)}³ = ${fmt(none, 4)}`), T(`P(co najmniej jedna) = 1 − ${fmt(none, 4)} = ${fmt(atLeast, 4)}`, `P(at least one) = 1 − ${fmt(none, 4)} = ${fmt(atLeast, 4)}`)], hints: [T('Użyj zdarzenia przeciwnego: „żadna nie wykryje”.', 'Use the complementary event: “none detects it”.'), T(`P(żadna) = ${fmt(1 - p)}³`, `P(none) = ${fmt(1 - p)}³`)], explanation: fmt(atLeast, 4) };
}

function dataC(d: Difficulty, r: Rng): GenOut {
  const labels = [T('I kw.', 'Q1'), T('II kw.', 'Q2'), T('III kw.', 'Q3'), T('IV kw.', 'Q4')];
  const values = labels.map(() => r.int(4, 20) * 10);
  if (d === 1) {
    const sum = values.reduce((a, b) => a + b, 0);
    return { prompt: T('Wykres przedstawia sprzedaż routerów (szt.) w kwartałach. Ile sprzedano łącznie w roku?', 'The chart shows router sales (pcs) by quarter. How many were sold in total during the year?'), visual: { type: 'bars', labels, values, title: T('Sprzedaż [szt.]', 'Sales [pcs]') }, answer: num(sum, { unit: 'szt.' }), steps: [`${values.join(' + ')} = ${sum}`], hints: [T('Dodaj wartości wszystkich słupków.', 'Add the values of all bars.'), T(`I kw.: ${values[0]}`, `Q1: ${values[0]}`)], explanation: `${sum} szt.` };
  }
  const i = r.int(0, 2);
  const ch = round(((values[i + 1] - values[i]) / values[i]) * 100, 2);
  if (d === 2) return { prompt: T(`O ile procent zmieniła się sprzedaż z ${labels[i]} do ${labels[i + 1]}? (wzrost dodatni, spadek ujemny, do 0,01)`, `By what percentage did sales change from ${labels[i]} to ${labels[i + 1]}? (increase positive, decrease negative, to 0.01)`), visual: { type: 'bars', labels, values, title: T('Sprzedaż [szt.]', 'Sales [pcs]') }, answer: num(ch, { tol: 0.011, unit: '%' }), steps: [T(`Zmiana: ${values[i + 1]} − ${values[i]} = ${values[i + 1] - values[i]}`, `Change: ${values[i + 1]} − ${values[i]} = ${values[i + 1] - values[i]}`), `${values[i + 1] - values[i]} / ${values[i]} · 100% = ${fmt(ch)}%`], hints: [T('Zmiana procentowa = (nowa − stara) / stara · 100%.', 'Percentage change = (new − old) / old · 100%.'), T(`Stara wartość: ${values[i]}`, `Old value: ${values[i]}`)], explanation: `${fmt(ch)}%` };
  const entries: [string, number][] = labels.map((l, k) => [`${l}: ${values[k]} szt.`, values[k] >= 100 ? 1 : 0]);
  return { prompt: T('Przeciągnij kwartały do właściwych grup: czy sprzedaż osiągnęła plan 100 szt.?', 'Drag the quarters into the right groups: did sales reach the target of 100 pcs?'), visual: { type: 'bars', labels, values, title: T('Sprzedaż [szt.]', 'Sales [pcs]') }, answer: sort(r, entries, [T('Poniżej planu', 'Below target'), T('Plan wykonany', 'Target met')]), steps: values.map((v, k) => `${labels[k]}: ${v} ${v >= 100 ? '≥' : '<'} 100`), hints: [T('Porównaj każdą wartość z 100.', 'Compare each value with 100.'), T('Plan wykonany oznacza co najmniej 100 szt.', 'Target met means at least 100 pcs.')], explanation: T('Plan to co najmniej 100 sztuk.', 'The target is at least 100 items.') };
}

function optimizationC(d: Difficulty, r: Rng): GenOut {
  if (d <= 2) {
    const a1 = r.int(20, 60), b1 = r.int(1, 4) / 10, a2 = r.int(0, 15), b2 = b1 + r.int(1, 4) / 10, use = r.int(100, 400);
    const c1 = round(a1 + b1 * use, 2), c2 = round(a2 + b2 * use, 2);
    if (c1 === c2) return optimizationC(d, r);
    const better = c1 < c2 ? T('Taryfa A', 'Plan A') : T('Taryfa B', 'Plan B');
    return { prompt: T(`Firma zużywa ${use} jednostek miesięcznie. Taryfa A: ${a1} zł abonamentu + ${fmt(b1)} zł/jedn. Taryfa B: ${a2} zł + ${fmt(b2)} zł/jedn. Która taryfa jest tańsza?`, `A company uses ${use} units per month. Plan A: ${a1} zł subscription + ${fmt(b1)} zł/unit. Plan B: ${a2} zł + ${fmt(b2)} zł/unit. Which plan is cheaper?`), answer: choice(r, better, [better === T('Taryfa A', 'Plan A') ? T('Taryfa B', 'Plan B') : T('Taryfa A', 'Plan A'), T('Obie kosztują tyle samo', 'Both cost the same')]), steps: [`A: ${a1} + ${fmt(b1)}·${use} = ${fmt(c1)} zł`, `B: ${a2} + ${fmt(b2)}·${use} = ${fmt(c2)} zł`, T(`Tańsza: ${better}`, `Cheaper: ${better}`)], hints: [T('Oblicz miesięczny koszt w obu taryfach.', 'Calculate the monthly cost for both plans.'), `A: ${fmt(c1)} zł`], explanation: `${better} (${fmt(Math.min(c1, c2))} zł)` };
  }
  const tasks = [r.int(2, 6), r.int(1, 5), r.int(3, 8)];
  const labels = [T('Cięcie', 'Cutting'), T('Spawanie', 'Welding'), T('Lakierowanie', 'Painting')];
  return { prompt: T(`Trzy etapy produkcji detalu trwają: ${labels.map((l, i) => `${l} ${tasks[i]} min`).join(', ')}. Etapy wykonuje się kolejno na jednym stanowisku. Ile detali powstanie w ciągu 8 godzin?`, `The three production stages of a part take: ${labels.map((l, i) => `${l} ${tasks[i]} min`).join(', ')}. The stages are done one after another at a single workstation. How many parts are made in 8 hours?`), answer: num(Math.floor(480 / (tasks[0] + tasks[1] + tasks[2])), { unit: 'szt.' }), steps: [T(`Czas jednego detalu: ${tasks.join(' + ')} = ${tasks[0] + tasks[1] + tasks[2]} min`, `Time per part: ${tasks.join(' + ')} = ${tasks[0] + tasks[1] + tasks[2]} min`), `8 h = 480 min`, T(`480 : ${tasks[0] + tasks[1] + tasks[2]} = ${fmt(480 / (tasks[0] + tasks[1] + tasks[2]), 2)} → ${Math.floor(480 / (tasks[0] + tasks[1] + tasks[2]))} pełnych detali`, `480 : ${tasks[0] + tasks[1] + tasks[2]} = ${fmt(480 / (tasks[0] + tasks[1] + tasks[2]), 2)} → ${Math.floor(480 / (tasks[0] + tasks[1] + tasks[2]))} complete parts`)], hints: [T('Zsumuj czasy etapów.', 'Add up the stage times.'), T('8 h = 480 min; liczymy tylko pełne detale.', '8 h = 480 min; we count only complete parts.')], explanation: `${Math.floor(480 / (tasks[0] + tasks[1] + tasks[2]))} szt.` };
}

export const CATEGORIES_C: CategoryDef[] = [
  { id: 'c_arith', name: T('Obliczenia techniczne', 'Technical calculations'), level: 'C', branch: 'arytmetyka', generate: arithC },
  { id: 'c_integers', name: T('Liczby całkowite w praktyce', 'Integers in practice'), level: 'C', branch: 'arytmetyka', generate: integersC },
  { id: 'c_formulas', name: T('Wzory techniczne', 'Technical formulas'), level: 'C', branch: 'technika', generate: formulas },
  { id: 'c_finance', name: T('VAT, marża, rabat', 'VAT, markup, discount'), level: 'C', branch: 'ulamki', generate: finance },
  { id: 'c_interest', name: T('Lokaty i odsetki', 'Deposits and interest'), level: 'C', branch: 'ulamki', generate: interest },
  { id: 'c_efficiency', name: T('Wydajność i proporcje', 'Productivity and proportions'), level: 'C', branch: 'ulamki', generate: efficiency },
  { id: 'c_units', name: T('Przeliczanie jednostek', 'Unit conversion'), level: 'C', branch: 'technika', generate: unitsC },
  { id: 'c_area', name: T('Powierzchnie w praktyce', 'Surface areas in practice'), level: 'C', branch: 'geometria', generate: areaPractical },
  { id: 'c_volume', name: T('Objętości i zbiorniki', 'Volumes and tanks'), level: 'C', branch: 'geometria', generate: volumePractical },
  { id: 'c_pythagoras', name: T('Pitagoras w technice', 'Pythagoras in engineering'), level: 'C', branch: 'geometria', generate: pythagorasC },
  { id: 'c_equations', name: T('Równania w zadaniach', 'Equations in word problems'), level: 'C', branch: 'algebra', generate: equationsC },
  { id: 'c_systems', name: T('Układy równań', 'Systems of equations'), level: 'C', branch: 'algebra', generate: systemsC },
  { id: 'c_costfunc', name: T('Funkcja kosztów', 'Cost function'), level: 'C', branch: 'funkcje', generate: costFunc },
  { id: 'c_estimate', name: T('Kosztorysowanie', 'Cost estimating'), level: 'C', branch: 'technika', generate: estimate },
  { id: 'c_trig', name: T('Trygonometria w praktyce', 'Trigonometry in practice'), level: 'C', branch: 'analiza', generate: trigC },
  { id: 'c_sequences', name: T('Ciągi w ekonomii', 'Sequences in economics'), level: 'C', branch: 'analiza', generate: sequencesC },
  { id: 'c_logs', name: T('Logarytmy w technice', 'Logarithms in engineering'), level: 'C', branch: 'analiza', generate: logsC },
  { id: 'c_functions', name: T('Funkcje w zastosowaniach', 'Functions in applications'), level: 'C', branch: 'funkcje', generate: functionsC },
  { id: 'c_stats', name: T('Statystyka produkcji', 'Production statistics'), level: 'C', branch: 'statystyka', generate: statsC },
  { id: 'c_probability', name: T('Prawdopodobieństwo w kontroli jakości', 'Probability in quality control'), level: 'C', branch: 'statystyka', generate: probabilityC },
  { id: 'c_data', name: T('Analiza danych', 'Data analysis'), level: 'C', branch: 'statystyka', generate: dataC },
  { id: 'c_optimization', name: T('Optymalizacja procesów', 'Process optimisation'), level: 'C', branch: 'technika', generate: optimizationC },
];
