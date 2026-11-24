import type { TaskVisual } from '../../game/types';
import { fmt } from '../../game/math/format';
import { T } from '../../game/i18n';

const S = { stroke: '#2b1d52', strokeWidth: 2.5, strokeLinejoin: 'round' as const };
const label = (x: number, y: number, t: string, anchor: 'middle' | 'start' | 'end' = 'middle') => <text x={x} y={y} textAnchor={anchor} fontSize="15" fontWeight="800" fill="#2b1d52">{t}</text>;

export function TaskVisualView({ v }: { v: TaskVisual }) {
  switch (v.type) {
    case 'rect': case 'square': {
      const w = v.type === 'rect' ? v.w : v.a, h = v.type === 'rect' ? v.h : v.a;
      const k = 160 / Math.max(w, h);
      const W = w * k, H = h * k;
      return <svg className="task-visual" viewBox={`0 0 ${W + 80} ${H + 60}`} width={W + 80} height={H + 60} role="img" aria-label={T(`Prostokąt ${w} na ${h} ${v.unit}`, `Rectangle ${w} by ${h} ${v.unit}`)}>
        <rect x="40" y="20" width={W} height={H} fill="#cde8ff" {...S} />{label(40 + W / 2, 16 + 0, '')}{label(40 + W / 2, H + 44, `${fmt(w)} ${v.unit}`)}{label(34, 24 + H / 2, `${fmt(h)} ${v.unit}`, 'end')}
      </svg>;
    }
    case 'triangle': {
      const k = 160 / Math.max(v.base, v.height);
      const B = v.base * k, H = v.height * k, ox = 30, oy = 20;
      const apex = ox + B * 0.35;
      return <svg className="task-visual" viewBox={`0 0 ${B + 80} ${H + 60}`} width={B + 80} height={H + 60} role="img" aria-label={T("Trójkąt", "Triangle")}>
        <path d={`M${ox} ${oy + H} L${ox + B} ${oy + H} L${apex} ${oy}Z`} fill="#ffe0b8" {...S} />
        <line x1={apex} y1={oy} x2={apex} y2={oy + H} stroke="#d94b6b" strokeWidth="2" strokeDasharray="6 4" />
        {label(ox + B / 2, oy + H + 22, `${fmt(v.base)} ${v.unit}`)}{label(apex + 6, oy + H / 2, `h = ${fmt(v.height)} ${v.unit}`, 'start')}
      </svg>;
    }
    case 'trapezoid': {
      const k = 180 / v.a;
      const A = v.a * k, Bt = v.b * k, H = Math.min(120, v.h * k), ox = 30, oy = 20;
      const off = (A - Bt) / 2;
      return <svg className="task-visual" viewBox={`0 0 ${A + 60} ${H + 64}`} width={A + 60} height={H + 64} role="img" aria-label={T("Trapez", "Trapezoid")}>
        <path d={`M${ox} ${oy + H} L${ox + A} ${oy + H} L${ox + off + Bt} ${oy} L${ox + off} ${oy}Z`} fill="#d7f5d0" {...S} />
        <line x1={ox + off} y1={oy} x2={ox + off} y2={oy + H} stroke="#d94b6b" strokeWidth="2" strokeDasharray="6 4" />
        {label(ox + A / 2, oy + H + 22, `${fmt(v.a)} ${v.unit}`)}{label(ox + A / 2, oy - 4 + 0, '')}{label(ox + off + Bt / 2, oy + 16, `${fmt(v.b)} ${v.unit}`)}{label(ox + off - 4, oy + H / 2, `h=${fmt(v.h)}`, 'end')}
      </svg>;
    }
    case 'rightTriangle':
      return <svg className="task-visual" viewBox="0 0 240 170" width="240" height="170" role="img" aria-label={T("Trójkąt prostokątny", "Right triangle")}>
        <path d="M30 140 L200 140 L30 30Z" fill="#e6dcff" {...S} />
        <path d="M30 124 L46 124 L46 140" fill="none" stroke="#2b1d52" strokeWidth="2" />
        {label(18, 90, v.a, 'end')}{label(115, 162, v.b)}{label(125, 78, v.c, 'start')}
        {v.angle && <><path d="M176 140 A24 24 0 0 0 181 128" fill="none" stroke="#d94b6b" strokeWidth="2.5" />{label(165, 132, v.angle, 'end')}</>}
      </svg>;
    case 'circle':
      return <svg className="task-visual" viewBox="0 0 180 180" width="180" height="180" role="img" aria-label={T("Koło", "Circle")}>
        <circle cx="90" cy="90" r="70" fill="#ffe8f2" {...S} /><line x1="90" y1="90" x2="160" y2="90" stroke="#d94b6b" strokeWidth="2.5" /><circle cx="90" cy="90" r="3.5" fill="#2b1d52" />{label(125, 84, `r = ${fmt(v.r)}${v.unit ? ' ' + v.unit : ''}`)}
      </svg>;
    case 'cuboid': {
      const m = Math.max(v.a, v.b, v.c);
      const a = (v.a / m) * 130 + 20, c = (v.c / m) * 100 + 16, b = (v.b / m) * 50 + 12;
      const ox = 20, oy = 30 + b;
      return <svg className="task-visual" viewBox={`0 0 ${a + b + 90} ${c + b + 70}`} width={a + b + 90} height={c + b + 70} role="img" aria-label={T("Prostopadłościan", "Cuboid")}>
        <path d={`M${ox} ${oy} L${ox + b} ${oy - b} L${ox + a + b} ${oy - b} L${ox + a} ${oy}Z`} fill="#d6c7ff" {...S} />
        <path d={`M${ox + a} ${oy} L${ox + a + b} ${oy - b} L${ox + a + b} ${oy - b + c} L${ox + a} ${oy + c}Z`} fill="#b39dff" {...S} />
        <rect x={ox} y={oy} width={a} height={c} fill="#e9e0ff" {...S} />
        {label(ox + a / 2, oy + c + 20, `${fmt(v.a)} ${v.unit}`)}{label(ox + a + b + 6, oy - b + c / 2 + 4, `${fmt(v.c)} ${v.unit}`, 'start')}{label(ox + a + b / 2 + 4, oy - b / 2 - 6, `${fmt(v.b)} ${v.unit}`, 'start')}
      </svg>;
    }
    case 'cylinder':
      return <svg className="task-visual" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label={T("Walec", "Cylinder")}>
        <path d="M40 40 L40 160 A60 16 0 0 0 160 160 L160 40" fill="#cdf3ff" {...S} />
        <ellipse cx="100" cy="40" rx="60" ry="16" fill="#e6faff" {...S} />
        <line x1="100" y1="40" x2="160" y2="40" stroke="#d94b6b" strokeWidth="2.5" />
        {label(130, 34, `r = ${fmt(v.r)}`)}{label(170, 104, `h = ${fmt(v.h)}`, 'start')}
      </svg>;
    case 'bars': {
      const max = Math.max(...v.values);
      const W = 60 + v.values.length * 56;
      const step = max > 50 ? 20 : max > 20 ? 5 : 2;
      const top = Math.ceil(max / step) * step;
      return <svg className="task-visual" viewBox={`0 0 ${W} 240`} width={W} height={240} role="img" aria-label={v.title}>
        {label(W / 2, 18, v.title)}
        {Array.from({ length: top / step + 1 }, (_, i) => { const y = 200 - (i * step / top) * 160; return <g key={i}><line x1="44" x2={W - 8} y1={y} y2={y} stroke="#2b1d52" strokeOpacity="0.15" /><text x="38" y={y + 4} fontSize="11" textAnchor="end" fill="#2b1d52">{i * step}</text></g>; })}
        {v.values.map((val, i) => { const h = (val / top) * 160; return <g key={i}><rect x={54 + i * 56} y={200 - h} width="36" height={h} rx="4" fill={['#8a62d8', '#2b9fc0', '#e0794b', '#3fa34d', '#d94b6b'][i % 5]} stroke="#2b1d52" strokeWidth="1.5" /><text x={72 + i * 56} y="218" fontSize="12" textAnchor="middle" fill="#2b1d52" fontWeight="700">{v.labels[i]}</text></g>; })}
        <line x1="44" x2={W - 8} y1="200" y2="200" stroke="#2b1d52" strokeWidth="2" />
      </svg>;
    }
    case 'table':
      return <table className="task-table"><thead><tr>{v.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{v.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{typeof c === 'number' ? fmt(c) : c}</td>)}</tr>)}</tbody></table>;
    case 'fractionBar':
      return <svg className="task-visual" viewBox={`0 0 ${v.den * 34 + 20} 60`} width={v.den * 34 + 20} height={60} role="img" aria-label={T(`Ułamek ${v.num}/${v.den}`, `Fraction ${v.num}/${v.den}`)}>
        {Array.from({ length: v.den }, (_, i) => <rect key={i} x={10 + i * 34} y="12" width="34" height="36" fill={i < v.num ? '#7fd8e6' : '#fff'} {...S} strokeWidth={2} />)}
      </svg>;
  }
}
