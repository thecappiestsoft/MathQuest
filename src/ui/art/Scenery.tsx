// Ilustracje krain – elementy dekoracyjne SVG wspólne dla mapy świata i scen krain.
import type { LandId } from '../../game/types';

export function Tree({ x, y, s = 1, c = '#3fa34d' }: { x: number; y: number; s?: number; c?: string }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-3" y="0" width="6" height="14" fill="#7a4b24" /><circle cx="0" cy="-6" r="12" fill={c} stroke="#1c4d2a" strokeWidth="2" /><circle cx="-4" cy="-10" r="4" fill="#fff" opacity="0.25" /></g>);
}
export function Mountain({ x, y, s = 1, c = '#9b7fd4', snow = true }: { x: number; y: number; s?: number; c?: string; snow?: boolean }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-40 0 L0 -60 L40 0Z" fill={c} stroke="#3b2a5c" strokeWidth="2.5" strokeLinejoin="round" /><path d="M0 -60 L40 0 L10 0Z" fill="#000" opacity="0.15" />{snow && <path d="M-13 -40 L0 -60 L13 -40 L6 -44 L0 -38 L-6 -44Z" fill="#fff" />}</g>);
}
export function Castle({ x, y, s = 1, c = '#d9cbb8', roof = '#c2410c' }: { x: number; y: number; s?: number; c?: string; roof?: string }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`} stroke="#3b2a1c" strokeWidth="2" strokeLinejoin="round">
    <rect x="-24" y="-30" width="48" height="30" fill={c} /><rect x="-34" y="-46" width="16" height="46" fill={c} /><rect x="18" y="-46" width="16" height="46" fill={c} />
    <path d="M-36 -46 L-26 -62 L-16 -46Z M16 -46 L26 -62 L36 -46Z" fill={roof} /><path d="M-8 0 L-8 -14 Q0 -22 8 -14 L8 0Z" fill="#5a3a22" />
    <path d="M-26 -62 L-26 -72 L-18 -68 L-26 -66" fill="#ff5e7e" /></g>);
}
export function Tower({ x, y, h = 70, c = '#c9c4e8', sym = 'x' }: { x: number; y: number; h?: number; c?: string; sym?: string }) {
  return (<g transform={`translate(${x} ${y})`} stroke="#2b2b4b" strokeWidth="2" strokeLinejoin="round">
    <rect x="-12" y={-h} width="24" height={h} fill={c} /><path d={`M-16 ${-h} L0 ${-h - 22} L16 ${-h}Z`} fill="#e0794b" />
    <circle cx="0" cy={-h + 18} r="8" fill="#fff6c9" /><text x="0" y={-h + 22} fontSize="11" textAnchor="middle" fill="#7a3d0b" stroke="none" fontWeight="900">{sym}</text></g>);
}
export function Planet({ x, y, r = 16, c = '#ff9f43', ring = true }: { x: number; y: number; r?: number; c?: string; ring?: boolean }) {
  return (<g transform={`translate(${x} ${y})`}><circle r={r} fill={c} stroke="#0d0a26" strokeWidth="2" /><ellipse cx={-r / 3} cy={-r / 3} rx={r / 3} ry={r / 5} fill="#fff" opacity="0.3" />{ring && <ellipse rx={r * 1.7} ry={r * 0.45} fill="none" stroke="#ffe8a3" strokeWidth="2.5" transform="rotate(-20)" />}</g>);
}
export function Star({ x, y, r = 2 }: { x: number; y: number; r?: number }) { return <circle cx={x} cy={y} r={r} fill="#fff" className="twinkle" />; }
export function Dice({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(12)`}><rect x="-12" y="-12" width="24" height="24" rx="5" fill="#fff" stroke="#4d2433" strokeWidth="2" /><circle cx="-5" cy="-5" r="2.4" fill="#d94b6b" /><circle cx="5" cy="5" r="2.4" fill="#d94b6b" /><circle cx="0" cy="0" r="2.4" fill="#d94b6b" /></g>);
}
export function Wheel({ x, y, r = 34 }: { x: number; y: number; r?: number }) {
  const cols = ['#ff7a8a', '#ffd36e', '#7ee0a8', '#7cc7ff', '#c8a2ff', '#ffa86e'];
  return (<g transform={`translate(${x} ${y})`} className="spin-slow">{cols.map((c, i) => { const a1 = (i / 6) * Math.PI * 2, a2 = ((i + 1) / 6) * Math.PI * 2; return <path key={c} d={`M0 0 L${r * Math.cos(a1)} ${r * Math.sin(a1)} A${r} ${r} 0 0 1 ${r * Math.cos(a2)} ${r * Math.sin(a2)}Z`} fill={c} stroke="#4d2433" strokeWidth="1.5" />; })}<circle r="5" fill="#4d2433" /></g>);
}
export function FloatIsland({ x, y, w = 70, c = '#7fd8e6' }: { x: number; y: number; w?: number; c?: string }) {
  return (<g transform={`translate(${x} ${y})`}><path d={`M${-w / 2} 0 Q0 -10 ${w / 2} 0 L${w / 5} ${w / 2.2} L${-w / 6} ${w / 2.6}Z`} fill="#b07d57" stroke="#5a3a22" strokeWidth="2" /><path d={`M${-w / 2} 0 Q0 -14 ${w / 2} 0 Q0 8 ${-w / 2} 0Z`} fill={c} stroke="#1d5a7a" strokeWidth="2" /></g>);
}

/** Dekoracje charakterystyczne dla krainy (w układzie 0..1000 × 0..600). */
export function LandDecor({ land }: { land: LandId }) {
  switch (land) {
    case 'dolina':
      return (<g>
        <path d="M0 420 Q250 360 500 410 T1000 400 L1000 600 L0 600Z" fill="#6cc25a" />
        <path d="M0 480 Q300 430 600 480 T1000 470 L1000 600 L0 600Z" fill="#5bb34b" />
        <path d="M120 600 Q300 470 520 440 Q700 410 980 300" stroke="#e8d9a8" strokeWidth="26" fill="none" opacity="0.6" />
        {[[60, 380], [140, 350], [880, 430], [930, 470], [620, 330], [700, 250], [760, 280], [300, 300], [240, 520]].map(([x, y], i) => <Tree key={i} x={x} y={y} s={1.4} />)}
        <Castle x={820} y={140} s={1.5} />
        <path d="M300 330 Q345 300 390 330" stroke="#8d8d8d" strokeWidth="10" fill="none" /><path d="M300 330 Q345 300 390 330" stroke="#bdbdbd" strokeWidth="5" fill="none" />
        {['+', '×', '−', ':'].map((s, i) => <text key={s} x={180 + i * 200} y={120 + (i % 2) * 40} fontSize="34" fill="#fff" opacity="0.5" fontWeight="900" className="float-slow">{s}</text>)}
      </g>);
    case 'wyspy':
      return (<g>
        <rect y="380" width="1000" height="220" fill="#58c4dd" />
        <path d="M0 400 Q60 390 120 400 T240 400 T360 400 T480 400 T600 400 T720 400 T840 400 T960 400 T1080 400" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" fill="none" />
        <FloatIsland x={330} y={250} w={140} /><FloatIsland x={660} y={190} w={120} /><FloatIsland x={860} y={110} w={110} /><FloatIsland x={140} y={460} w={160} />
        <path d="M330 270 L330 400" stroke="#bfefff" strokeWidth="14" opacity="0.8" /><path d="M326 270 L326 400" stroke="#fff" strokeWidth="3" opacity="0.8" />
        <path d="M400 245 Q520 200 600 190" stroke="#c9f3ff" strokeWidth="6" fill="none" strokeDasharray="10 6" />
        {['½', '¼', '%', '¾'].map((s, i) => <text key={s} x={150 + i * 230} y={100 + (i % 2) * 60} fontSize="36" fill="#fff" opacity="0.55" fontWeight="900" className="float-slow">{s}</text>)}
      </g>);
    case 'gory':
      return (<g>
        <Mountain x={150} y={420} s={3} c="#a68bd8" /><Mountain x={420} y={400} s={3.6} c="#8f74c8" /><Mountain x={720} y={420} s={3.2} c="#b49ce0" /><Mountain x={900} y={430} s={2.4} c="#9a80d0" />
        <path d="M0 440 Q500 400 1000 440 L1000 600 L0 600Z" fill="#b59b7d" />
        <path d="M0 500 Q500 470 1000 510 L1000 600 L0 600Z" fill="#a0866a" />
        {[[480, 520], [520, 540], [800, 500]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l12 -26 l12 26z`} fill="#c9b8ff" stroke="#4b3a6b" strokeWidth="2" />)}
        <path d="M560 300 L600 230 L640 300Z" fill="#e8d9b8" stroke="#4b3a6b" strokeWidth="2.5" /><rect x="572" y="300" width="56" height="30" fill="#e8d9b8" stroke="#4b3a6b" strokeWidth="2.5" />
      </g>);
    case 'miasto':
      return (<g>
        <path d="M0 460 L1000 460 L1000 600 L0 600Z" fill="#8f9bc0" />
        {[[80, 'x', 120], [180, 'y', 160], [300, '=', 110], [420, 'ƒ', 200], [560, 'a', 140], [680, '√', 180], [820, 'Σ', 240], [920, 'b', 130]].map(([x, s, h]) => <Tower key={String(x)} x={x as number} y={460} h={h as number} sym={s as string} />)}
        <path d="M120 120 Q220 40 320 120 T520 120" stroke="#e0794b" strokeWidth="4" fill="none" opacity="0.7" className="float-slow" />
        <path d="M600 160 L760 80" stroke="#5c6bc0" strokeWidth="4" opacity="0.7" />
        <rect x="380" y="60" width="160" height="60" rx="8" fill="#2c3554" stroke="#fff" strokeWidth="3" opacity="0.85" /><text x="460" y="98" fontSize="22" fill="#fff" textAnchor="middle" fontWeight="800">2x + 3 = 11</text>
      </g>);
    case 'kosmos':
      return (<g>
        {Array.from({ length: 70 }, (_, i) => <Star key={i} x={(i * 137) % 1000} y={(i * 71) % 600} r={(i % 3) + 1} />)}
        <Planet x={160} y={160} r={40} c="#ff9f43" /><Planet x={820} y={420} r={56} c="#7ee0ff" /><Planet x={520} y={110} r={22} c="#ff6ad5" ring={false} /><Planet x={330} y={480} r={30} c="#9cf27a" />
        <path d="M0 300 Q250 220 500 300 T1000 300" stroke="#7ee0ff" strokeWidth="2" fill="none" opacity="0.4" />
        <circle cx="880" cy="90" r="38" fill="none" stroke="#b39dff" strokeWidth="6" strokeDasharray="12 8" className="spin-slow" />
      </g>);
    case 'twierdza':
      return (<g>
        <path d="M0 450 Q500 420 1000 450 L1000 600 L0 600Z" fill="#a36b5b" />
        <path d="M0 520 Q500 500 1000 520 L1000 600 L0 600Z" fill="#8e5a4c" />
        <g stroke="#4d2433" strokeWidth="2.5"><rect x="660" y="140" width="260" height="170" fill="#d9a28c" /><rect x="640" y="90" width="50" height="220" fill="#c98f79" /><rect x="890" y="90" width="50" height="220" fill="#c98f79" />
          <path d="M630 90 L665 40 L700 90Z M880 90 L915 40 L950 90Z" fill="#d94b6b" /><path d="M760 310 L760 250 Q790 220 820 250 L820 310Z" fill="#4d2433" /></g>
        <Wheel x={480} y={300} r={60} />
        <Dice x={200} y={420} s={1.6} /><Dice x={330} y={500} s={1.3} /><Dice x={580} y={520} s={1.1} />
        <g transform="translate(120 140)" stroke="#4d2433" strokeWidth="2"><rect width="120" height="80" rx="6" fill="#fff6e8" />{[18, 40, 30, 58].map((h, i) => <rect key={i} x={14 + i * 26} y={70 - h} width="18" height={h} fill={['#ff7a8a', '#ffd36e', '#7ee0a8', '#7cc7ff'][i]} />)}</g>
      </g>);
  }
}
