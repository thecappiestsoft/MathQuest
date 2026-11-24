// Formatowanie liczb (PL: przecinek dziesiętny, EN: kropka) oraz arytmetyka ułamków.
import { getLang } from '../i18n';

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}
export function lcm(a: number, b: number): number { return Math.abs(a * b) / gcd(a, b); }

/** Zaokrąglenie do n miejsc (bez artefaktów binarnych). */
export function round(x: number, n = 2): number {
  const f = Math.pow(10, n);
  return Math.round((x + Number.EPSILON * Math.sign(x)) * f) / f;
}

/** Liczba w zapisie polskim: przecinek dziesiętny, minus typograficzny. */
export function fmt(x: number, maxDec = 4): string {
  const r = round(x, maxDec);
  let s = String(Math.abs(r));
  if (s.includes('e')) s = Math.abs(r).toFixed(maxDec).replace(/0+$/, '').replace(/\.$/, '');
  if (getLang() === 'pl') s = s.replace('.', ',');
  const sep = getLang() === 'pl' ? ',' : '.';
  // separator tysięcy (spacja) dla dużych liczb całkowitych
  const [int, dec] = s.split(sep);
  const intS = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : int;
  return (r < 0 ? '−' : '') + intS + (dec ? sep + dec : '');
}

/** Liczba w nawiasie gdy ujemna (do wyrażeń). */
export function fp(x: number): string { return x < 0 ? `(${fmt(x)})` : fmt(x); }

export function frac(n: number, d: number): string {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  n /= g; d /= g;
  if (d === 1) return fmt(n);
  return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
}

/** Współczynnik przy x w zapisie wyrażenia: 1x -> x, -1x -> -x. */
export function coef(a: number, v = 'x', first = true): string {
  if (a === 0) return '';
  const sign = a < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
  const abs = Math.abs(a);
  return sign + (abs === 1 ? '' : fmt(abs)) + v;
}
/** Wyraz wolny z odpowiednim znakiem. */
export function cst(b: number, first = false): string {
  if (b === 0) return first ? '0' : '';
  if (first) return fmt(b);
  return b < 0 ? ` − ${fmt(-b)}` : ` + ${fmt(b)}`;
}
export function linearStr(a: number, b: number, v = 'x'): string {
  const s = coef(a, v, true) + cst(b, a === 0);
  return s || '0';
}
export function quadStr(a: number, b: number, c: number): string {
  let s = coef(a, 'x²', true);
  s += coef(b, 'x', s === '');
  s += cst(c, s === '');
  return s || '0';
}
