import { useRef, useState, type KeyboardEvent } from 'react';
import type { CurveSpec, TaskAnswer } from '../../game/types';
import type { UserAnswer } from '../../game/math/check';
import { T } from '../../game/i18n';

type A<K extends TaskAnswer['kind']> = Extract<TaskAnswer, { kind: K }>;
interface P<K extends TaskAnswer['kind'], U> { a: A<K>; value: U; onChange: (v: U) => void; locked: boolean; onSubmit: () => void }

// ---------- Liczba ----------
export function NumberInput({ value, onChange, locked, onSubmit, a }: P<'number', string>) {
  const ref = useRef<HTMLInputElement>(null);
  const insert = (s: string) => { onChange(value + s); ref.current?.focus(); };
  return (
    <div className="num-input">
      <div className="row gap center wrap">
        <input ref={ref} className="answer-field" value={value} disabled={locked} autoFocus inputMode="text" autoComplete="off" spellCheck={false}
          aria-label={T("Twoja odpowiedź", "Your answer")} placeholder={T("Wpisz wynik…", "Type the result…")}
          onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onSubmit(); }} />
        {a.unit && <span className="unit">{a.unit}</span>}
      </div>
      {!locked && (
        <div className="keypad" aria-label={T("Znaki pomocnicze", "Helper keys")}>
          {['−', ',', '/'].map((k) => <button key={k} type="button" className="key" onClick={() => insert(k === '−' ? '-' : k)} aria-label={k === '/' ? T('kreska ułamkowa', 'fraction bar') : k === ',' ? 'przecinek' : 'minus'}>{k}</button>)}
          <button type="button" className="key" onClick={() => { onChange(value.slice(0, -1)); ref.current?.focus(); }} aria-label={T("Usuń znak", "Delete character")}>⌫</button>
        </div>
      )}
      <p className="hint-format">{T('Możesz wpisać liczbę całkowitą, dziesiętną (3,5) lub ułamek (3/4).', 'You can type a whole number, a decimal (3.5) or a fraction (3/4).')}</p>
    </div>
  );
}

// ---------- Wybór ----------
export function ChoiceInput({ a, value, onChange, locked, reveal, labels }: P<'choice', number> & { reveal: boolean; labels?: string[] }) {
  return (
    <div className="choices" role="radiogroup">
      {a.options.map((o, i) => {
        const cls = reveal ? (i === a.correct ? 'is-correct' : i === value ? 'is-wrong' : '') : i === value ? 'is-selected' : '';
        return (
          <button key={i} type="button" role="radio" aria-checked={i === value} className={`choice ${cls}`} disabled={locked} onClick={() => onChange(i)}>
            <span className="choice-key">{labels?.[i] ?? String.fromCharCode(65 + i)}</span><span className="choice-text">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---------- Znajdź błąd ----------
export function ErrorInput({ a, value, onChange, locked, reveal }: P<'error', number> & { reveal: boolean }) {
  return (
    <div className="error-steps" role="radiogroup" aria-label={T("Kroki obliczeń", "Calculation steps")}>
      {a.steps.map((s, i) => {
        const cls = reveal ? (i === a.wrong ? 'is-correct' : i === value ? 'is-wrong' : '') : i === value ? 'is-selected' : '';
        return (
          <button key={i} type="button" role="radio" aria-checked={i === value} className={`error-step ${cls}`} disabled={locked} onClick={() => onChange(i)}>
            <span className="step-no">{T("Krok ", "Step ")}{i + 1}</span><code>{s}</code>{value === i && !reveal && <span className="flag" aria-hidden>🚩</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Kolejność (przeciąganie + strzałki) ----------
export function OrderInput({ a, value, onChange, locked, reveal }: P<'order', number[]> & { reveal: boolean }) {
  const [drag, setDrag] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length || locked) return;
    const v = value.slice();
    const [x] = v.splice(from, 1);
    v.splice(to, 0, x);
    onChange(v);
  };
  return (
    <div className="order">
      <p className="muted small">{a.instruction}{T(". Przeciągnij elementy lub użyj strzałek.", ". Drag the items or use the arrows.")}</p>
      <ol className="order-list">
        {value.map((itemIdx, pos) => {
          const ok = reveal && a.correct[pos] === itemIdx;
          return (
            <li key={itemIdx} className={`order-item ${reveal ? (ok ? 'is-correct' : 'is-wrong') : ''} ${drag === pos ? 'dragging' : ''}`}
              draggable={!locked} onDragStart={() => setDrag(pos)} onDragEnd={() => setDrag(null)}
              onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) move(drag, pos); setDrag(null); }}>
              <span className="order-pos">{pos + 1}</span>
              <span className="order-text">{a.items[itemIdx]}</span>
              {!locked && (
                <span className="order-btns">
                  <button type="button" onClick={() => move(pos, pos - 1)} disabled={pos === 0} aria-label={T("Przesuń w górę", "Move up")}>▲</button>
                  <button type="button" onClick={() => move(pos, pos + 1)} disabled={pos === value.length - 1} aria-label={T("Przesuń w dół", "Move down")}>▼</button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ---------- Dopasowanie ----------
const PAIR_COLORS = ['#8a62d8', '#2b9fc0', '#e0794b', '#3fa34d', '#d94b6b', '#c8901a'];
export function MatchInput({ a, value, onChange, locked, reveal }: P<'match', number[]> & { reveal: boolean }) {
  const [sel, setSel] = useState<number | null>(null);
  const pick = (r: number) => {
    if (locked || sel === null) return;
    const v = value.map((x) => (x === r ? -1 : x));
    v[sel] = r;
    onChange(v);
    const nextFree = v.findIndex((x) => x < 0);
    setSel(nextFree >= 0 ? nextFree : null);
  };
  return (
    <div className="match">
      <p className="muted small">{T("Kliknij element po lewej, a potem pasujący element po prawej.", "Click an item on the left, then the matching item on the right.")}</p>
      <div className="match-cols">
        <div className="match-col">
          {a.left.map((l, i) => {
            const paired = value[i] >= 0;
            const color = paired ? PAIR_COLORS[i % PAIR_COLORS.length] : undefined;
            const st = reveal ? (value[i] === a.correct[i] ? 'is-correct' : 'is-wrong') : '';
            return <button key={i} type="button" disabled={locked} className={`match-item ${sel === i ? 'is-selected' : ''} ${st}`} style={color ? { borderColor: color, boxShadow: `inset 6px 0 0 ${color}` } : undefined} onClick={() => setSel(i)} aria-pressed={sel === i}>{l}</button>;
          })}
        </div>
        <div className="match-col">
          {a.right.map((r, j) => {
            const owner = value.indexOf(j);
            const color = owner >= 0 ? PAIR_COLORS[owner % PAIR_COLORS.length] : undefined;
            return <button key={j} type="button" disabled={locked} className="match-item" style={color ? { borderColor: color, boxShadow: `inset -6px 0 0 ${color}` } : undefined} onClick={() => pick(j)}>{r}</button>;
          })}
        </div>
      </div>
    </div>
  );
}

// ---------- Uzupełnianie luk ----------
export function FillInput({ a, value, onChange, locked, onSubmit }: P<'fill', string[]>) {
  const parts = a.template.split(/(\{\d+\})/);
  return (
    <div className="fill">
      {parts.map((p, i) => {
        const m = p.match(/^\{(\d+)\}$/);
        if (!m) return <span key={i} className="fill-text">{p}</span>;
        const k = +m[1];
        return <input key={i} className="fill-field" value={value[k] ?? ''} disabled={locked} autoFocus={k === 0} aria-label={T(`Luka ${k + 1}`, `Gap ${k + 1}`)} inputMode="text" autoComplete="off"
          onChange={(e) => { const v = value.slice(); v[k] = e.target.value; onChange(v); }} onKeyDown={(e) => { if (e.key === 'Enter') onSubmit(); }} />;
      })}
    </div>
  );
}

// ---------- Przeciąganie do pojemników ----------
export function SortInput({ a, value, onChange, locked, reveal }: P<'sort', number[]> & { reveal: boolean }) {
  const [sel, setSel] = useState<number | null>(null);
  const put = (item: number, bin: number) => { if (locked) return; const v = value.slice(); v[item] = bin; onChange(v); setSel(null); };
  const chip = (i: number) => {
    const st = reveal ? (value[i] === a.correct[i] ? 'is-correct' : 'is-wrong') : '';
    return <button key={i} type="button" draggable={!locked} disabled={locked} className={`chip ${sel === i ? 'is-selected' : ''} ${st}`}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(i)); setSel(i); }} onClick={() => setSel(sel === i ? null : i)} aria-pressed={sel === i}>{a.items[i]}</button>;
  };
  return (
    <div className="sort">
      <p className="muted small">{T('Przeciągnij elementy do pojemników (albo kliknij element, a potem pojemnik).', 'Drag the items into the containers (or click an item, then a container).')}</p>
      <div className="sort-pool" onDragOver={(e) => e.preventDefault()} onDrop={(e) => put(+e.dataTransfer.getData('text/plain'), -1)} onClick={() => sel !== null && put(sel, -1)}>
        {value.every((b) => b >= 0) ? <span className="muted small">{T("Wszystko rozłożone ✔", "Everything sorted ✔")}</span> : value.map((b, i) => (b < 0 ? chip(i) : null))}
      </div>
      <div className="sort-bins">
        {a.bins.map((bin, bi) => (
          <div key={bi} className={`sort-bin ${sel !== null ? 'droppable' : ''}`} role="button" tabIndex={0} aria-label={T(`Pojemnik: ${bin}`, `Container: ${bin}`)}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => put(+e.dataTransfer.getData('text/plain'), bi)}
            onClick={(e) => { if (e.target === e.currentTarget && sel !== null) put(sel, bi); }}
            onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && sel !== null) { e.preventDefault(); put(sel, bi); } }}>
            <div className="sort-bin-title">📦 {bin}</div>
            <div className="sort-bin-items">{value.map((b, i) => (b === bi ? chip(i) : null))}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Punkt na wykresie ----------
function curvePath(c: CurveSpec, range: number, toX: (x: number) => number, toY: (y: number) => number): string {
  if (c.type === 'points') return '';
  const pts: string[] = [];
  for (let x = -range; x <= range; x += 0.1) {
    const y = c.type === 'linear' ? c.a * x + c.b : c.a * x * x + c.b * x + c.c;
    if (Math.abs(y) > range * 1.5) continue;
    pts.push(`${pts.length ? 'L' : 'M'}${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
  }
  return pts.join(' ');
}

export function PointInput({ a, value, onChange, locked, reveal, onSubmit }: P<'point', { x: number; y: number } | null> & { reveal: boolean }) {
  const R = a.range;
  const size = 360, pad = 20, cell = (size - 2 * pad) / (2 * R);
  const toX = (x: number) => pad + (x + R) * cell;
  const toY = (y: number) => pad + (R - y) * cell;
  const svgRef = useRef<SVGSVGElement>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number }>(value ?? { x: 0, y: 0 });
  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    if (locked || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * size, sy = ((e.clientY - rect.top) / rect.height) * size;
    const x = Math.round((sx - pad) / cell - R), y = Math.round(R - (sy - pad) / cell);
    if (Math.abs(x) <= R && Math.abs(y) <= R) { onChange({ x, y }); setCursor({ x, y }); }
  };
  const key = (e: KeyboardEvent<SVGSVGElement>) => {
    if (locked) return;
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (d[e.key]) {
      e.preventDefault();
      const n = { x: Math.max(-R, Math.min(R, cursor.x + d[e.key][0])), y: Math.max(-R, Math.min(R, cursor.y + d[e.key][1])) };
      setCursor(n); onChange(n);
    } else if (e.key === 'Enter') { if (value) onSubmit(); else onChange(cursor); }
  };
  const lines = [];
  for (let i = -R; i <= R; i++) {
    lines.push(<line key={'v' + i} x1={toX(i)} x2={toX(i)} y1={pad} y2={size - pad} stroke="#2b1d52" strokeOpacity={i === 0 ? 0.9 : 0.12} strokeWidth={i === 0 ? 2 : 1} />);
    lines.push(<line key={'h' + i} y1={toY(i)} y2={toY(i)} x1={pad} x2={size - pad} stroke="#2b1d52" strokeOpacity={i === 0 ? 0.9 : 0.12} strokeWidth={i === 0 ? 2 : 1} />);
  }
  const labelEvery = R > 8 ? 2 : 1;
  return (
    <div className="point-input">
      <svg ref={svgRef} viewBox={`0 0 ${size} ${size}`} className="graph" onClick={click} onKeyDown={key} tabIndex={locked ? -1 : 0} role="application"
        aria-label={T(`Układ współrzędnych. Strzałki przesuwają punkt, aktualnie (${cursor.x}; ${cursor.y}).`, `Coordinate plane. Arrow keys move the point, currently (${cursor.x}; ${cursor.y}).`)}>
        <rect x="0" y="0" width={size} height={size} fill="#fbfaff" rx="12" />
        {lines}
        {Array.from({ length: 2 * R + 1 }, (_, k) => k - R).filter((i) => i !== 0 && i % labelEvery === 0).map((i) => (
          <g key={'l' + i} fontSize="10" fill="#2b1d52" opacity="0.7"><text x={toX(i)} y={toY(0) + 12} textAnchor="middle">{i}</text><text x={toX(0) - 4} y={toY(i) + 3} textAnchor="end">{i}</text></g>
        ))}
        <text x={size - pad} y={toY(0) - 6} fontSize="12" fontWeight="800" textAnchor="end">x</text>
        <text x={toX(0) + 6} y={pad + 8} fontSize="12" fontWeight="800">y</text>
        {a.curve && a.curve.type !== 'points' && <path d={curvePath(a.curve, R, toX, toY)} stroke="#2b9fc0" strokeWidth="3" fill="none" />}
        {a.curve?.type === 'points' && a.curve.pts.map(([px, py], i) => <g key={i}><circle cx={toX(px)} cy={toY(py)} r="5" fill="#2b9fc0" /><text x={toX(px) + 7} y={toY(py) - 6} fontSize="12" fontWeight="800" fill="#2b9fc0">{i === 0 ? 'A' : 'B'}</text></g>)}
        {a.curve?.type === 'points' && <line x1={toX(a.curve.pts[0][0])} y1={toY(a.curve.pts[0][1])} x2={toX(a.curve.pts[1][0])} y2={toY(a.curve.pts[1][1])} stroke="#2b9fc0" strokeWidth="2" strokeDasharray="5 4" />}
        {!locked && <circle cx={toX(cursor.x)} cy={toY(cursor.y)} r="9" fill="none" stroke="#8a62d8" strokeWidth="2" strokeDasharray="3 3" />}
        {reveal && <circle cx={toX(a.x)} cy={toY(a.y)} r="9" fill="#3fa34d" stroke="#fff" strokeWidth="2" />}
        {value && <circle cx={toX(value.x)} cy={toY(value.y)} r="7" fill={reveal ? (value.x === a.x && value.y === a.y ? '#3fa34d' : '#d94b6b') : '#d94b6b'} stroke="#fff" strokeWidth="2" />}
      </svg>
      <p className="muted small center">{T("Wybrany punkt: ", "Selected point: ")}<strong>{value ? `(${value.x}; ${value.y})`.replace(/-/g, '−') : '—'}</strong>{T(" · kliknij przecięcie linii siatki lub użyj strzałek", " · click a grid intersection or use the arrow keys")}</p>
    </div>
  );
}

export function initialUserValue(a: TaskAnswer): unknown {
  switch (a.kind) {
    case 'number': return '';
    case 'choice': case 'error': return -1;
    case 'order': return a.items.map((_, i) => i);
    case 'match': return a.left.map(() => -1);
    case 'fill': return a.values.map(() => '');
    case 'sort': return a.items.map(() => -1);
    case 'point': return null;
  }
}

export function toUserAnswer(a: TaskAnswer, v: unknown): UserAnswer {
  switch (a.kind) {
    case 'number': return { kind: 'number', text: v as string };
    case 'choice': return { kind: 'choice', index: v as number };
    case 'error': return { kind: 'error', index: v as number };
    case 'order': return { kind: 'order', order: v as number[] };
    case 'match': return { kind: 'match', pairs: v as number[] };
    case 'fill': return { kind: 'fill', texts: v as string[] };
    case 'sort': return { kind: 'sort', bins: v as number[] };
    case 'point': { const p = v as { x: number; y: number } | null; return p ? { kind: 'point', x: p.x, y: p.y } : { kind: 'point', x: NaN, y: NaN }; }
  }
}
