import { useId } from 'react';
import type { EnemyDef } from '../../game/types';

export function Monster({ enemy, size = 180, className = '' }: { enemy: Pick<EnemyDef, 'shape' | 'colors' | 'glyph' | 'name' | 'boss'>; size?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const [c1, c2] = enemy.colors;
  const st = { stroke: '#1c1033', strokeWidth: 3, strokeLinejoin: 'round' as const };
  const fill = `url(#mg${uid})`;
  const eyes = (y: number, dx = 14, cx = 80, angry = true) => (
    <g>
      <ellipse cx={cx - dx} cy={y} rx="7" ry="8" fill="#fff" {...st} strokeWidth={2} />
      <ellipse cx={cx + dx} cy={y} rx="7" ry="8" fill="#fff" {...st} strokeWidth={2} />
      <circle cx={cx - dx + 1} cy={y + 1} r="3.5" fill="#1c1033" />
      <circle cx={cx + dx + 1} cy={y + 1} r="3.5" fill="#1c1033" />
      {angry && <path d={`M${cx - dx - 8} ${y - 10} L${cx - dx + 6} ${y - 6} M${cx + dx + 8} ${y - 10} L${cx + dx - 6} ${y - 6}`} stroke="#1c1033" strokeWidth="3" strokeLinecap="round" />}
    </g>
  );
  const mouth = (y: number, cx = 80) => <path d={`M${cx - 12} ${y} Q${cx} ${y + 8} ${cx + 12} ${y}`} stroke="#1c1033" strokeWidth="3" fill="#5a1530" strokeLinecap="round" />;
  const glyph = (x: number, y: number, fs = 22, color = '#fff') => (
    <text x={x} y={y} fontSize={enemy.glyph.length > 2 ? fs * 0.7 : fs} textAnchor="middle" dominantBaseline="middle" fontWeight="900" fill={color} stroke="#1c1033" strokeWidth="1" fontFamily="Nunito, sans-serif">{enemy.glyph}</text>
  );
  let body;
  switch (enemy.shape) {
    case 'goblin':
      body = (<g>
        <path d="M30 70 L8 52 L44 62Z M130 70 L152 52 L116 62Z" fill={c1} {...st} />
        <ellipse cx="80" cy="120" rx="34" ry="28" fill={fill} {...st} />
        <circle cx="80" cy="72" r="40" fill={fill} {...st} />
        {eyes(68)}
        <path d="M62 92 Q80 102 98 92" stroke="#1c1033" strokeWidth="3" fill="#fff" />
        <path d="M68 93 L70 99 L73 94 M87 94 L90 99 L92 93" fill="#fff" stroke="#1c1033" strokeWidth="1.5" />
        {glyph(80, 124)}
      </g>);
      break;
    case 'blob':
      body = (<g>
        <path d="M24 140 Q14 80 50 50 Q80 26 110 50 Q146 80 136 140 Q120 132 108 142 Q94 130 80 142 Q66 130 52 142 Q40 132 24 140Z" fill={fill} {...st} />
        <ellipse cx="62" cy="64" rx="10" ry="6" fill="#fff" opacity="0.4" />
        {eyes(82, 16)}
        {mouth(104)}
        {glyph(80, 126)}
      </g>);
      break;
    case 'golem':
      body = (<g>
        <rect x="22" y="76" width="22" height="46" rx="6" fill={c2} {...st} />
        <rect x="116" y="76" width="22" height="46" rx="6" fill={c2} {...st} />
        <rect x="44" y="70" width="72" height="62" rx="10" fill={fill} {...st} />
        <rect x="52" y="132" width="20" height="18" rx="4" fill={c2} {...st} />
        <rect x="88" y="132" width="20" height="18" rx="4" fill={c2} {...st} />
        <rect x="52" y="24" width="56" height="46" rx="8" fill={fill} {...st} />
        <rect x="60" y="38" width="14" height="8" fill="#ffe066" {...st} strokeWidth={2} />
        <rect x="86" y="38" width="14" height="8" fill="#ffe066" {...st} strokeWidth={2} />
        <path d="M66 58 L94 58" stroke="#1c1033" strokeWidth="3" />
        {glyph(80, 101, 24)}
      </g>);
      break;
    case 'cube':
      body = (<g>
        <path d="M80 18 L136 46 L136 112 L80 140 L24 112 L24 46Z" fill={c2} {...st} />
        <path d="M80 18 L136 46 L80 74 L24 46Z" fill={c1} {...st} />
        <path d="M24 46 L80 74 L80 140 L24 112Z" fill={fill} {...st} />
        {eyes(96, 12, 52)}
        {glyph(108, 104, 26)}
      </g>);
      break;
    case 'pyramid':
      body = (<g>
        <path d="M80 12 L148 142 L12 142Z" fill={fill} {...st} />
        <path d="M80 12 L104 142 L148 142Z" fill={c2} opacity="0.55" />
        <ellipse cx="80" cy="82" rx="18" ry="12" fill="#fff" {...st} strokeWidth={2} />
        <circle cx="80" cy="82" r="7" fill="#1c1033" />
        <circle cx="82" cy="80" r="2" fill="#fff" />
        {glyph(80, 122, 24)}
      </g>);
      break;
    case 'shadow':
      body = (<g className="float-slow">
        <path d="M30 150 Q30 40 80 30 Q130 40 130 150 Q118 138 106 150 Q93 138 80 150 Q67 138 54 150 Q42 138 30 150Z" fill={fill} {...st} opacity="0.95" />
        <ellipse cx="66" cy="76" rx="8" ry="10" fill="#fff8b0" />
        <ellipse cx="94" cy="76" rx="8" ry="10" fill="#fff8b0" />
        <path d="M66 102 Q80 94 94 102" stroke="#fff8b0" strokeWidth="3" fill="none" />
        {glyph(80, 126)}
      </g>);
      break;
    case 'dragon':
      body = (<g>
        <path d="M44 74 L6 30 L22 80 L4 90 L44 96Z" fill={c2} {...st} />
        <path d="M116 74 L154 30 L138 80 L156 90 L116 96Z" fill={c2} {...st} />
        <path d="M110 130 Q150 140 150 110" stroke={c1} strokeWidth="10" fill="none" strokeLinecap="round" />
        <ellipse cx="80" cy="110" rx="40" ry="34" fill={fill} {...st} />
        <path d="M56 56 Q80 20 104 56 Q110 82 80 86 Q50 82 56 56Z" fill={fill} {...st} />
        <path d="M60 40 L52 22 L68 34Z M100 40 L108 22 L92 34Z" fill="#ffe066" {...st} strokeWidth={2} />
        {eyes(56, 11)}
        <path d="M70 74 L74 78 M90 74 L86 78" stroke="#1c1033" strokeWidth="2.5" />
        {glyph(80, 114)}
      </g>);
      break;
    case 'orb':
      body = (<g>
        <ellipse cx="80" cy="84" rx="70" ry="18" fill="none" stroke={c1} strokeWidth="5" opacity="0.7" transform="rotate(-18 80 84)" />
        <circle cx="80" cy="80" r="46" fill={fill} {...st} />
        <ellipse cx="62" cy="58" rx="12" ry="7" fill="#fff" opacity="0.45" />
        {eyes(76, 15)}
        {mouth(98)}
        <path d="M18 98 Q80 130 142 72" stroke={c2} strokeWidth="5" fill="none" opacity="0.9" />
        {glyph(80, 140, 20, c1)}
      </g>);
      break;
    case 'king':
      body = (<g>
        <path d="M26 150 L40 80 L120 80 L134 150Z" fill={c2} {...st} />
        <circle cx="80" cy="86" r="44" fill={fill} {...st} />
        <path d="M48 52 L48 22 L62 38 L80 14 L98 38 L112 22 L112 52Z" fill="#ffcf3f" {...st} />
        <circle cx="80" cy="34" r="5" fill="#e0245e" />
        {eyes(84, 15)}
        {mouth(106)}
        {glyph(80, 136, 20)}
      </g>);
      break;
    case 'wizard':
      body = (<g>
        <path d="M30 150 L52 70 L108 70 L130 150Z" fill={fill} {...st} />
        <circle cx="80" cy="66" r="26" fill="#d9c2ff" {...st} />
        <path d="M44 50 Q80 60 116 50 L86 4 Q80 0 76 6Z" fill={c2} {...st} />
        <path d="M58 82 Q80 120 102 82" fill="#e8e8f0" {...st} strokeWidth={2} />
        {eyes(64, 10)}
        <line x1="132" y1="150" x2="140" y2="56" stroke="#7a4b24" strokeWidth="5" strokeLinecap="round" />
        <circle cx="140" cy="54" r="8" fill={c1} {...st} strokeWidth={2} />
        {glyph(80, 128)}
      </g>);
      break;
    case 'titan':
      body = (<g>
        <path d="M80 6 L132 40 L148 100 L110 150 L50 150 L12 100 L28 40Z" fill={fill} {...st} />
        <path d="M80 6 L80 150 M28 40 L132 40 M12 100 L148 100" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
        <path d="M80 6 L132 40 L80 60 L28 40Z" fill="#fff" opacity="0.15" />
        <path d="M52 66 L72 72 M108 66 L88 72" stroke="#ffe066" strokeWidth="6" strokeLinecap="round" />
        <path d="M60 104 L70 96 L80 104 L90 96 L100 104" stroke="#ffe066" strokeWidth="4" fill="none" strokeLinejoin="round" />
        {glyph(80, 128, 26, '#ffe066')}
      </g>);
      break;
    case 'dice':
      body = (<g>
        <rect x="26" y="30" width="108" height="108" rx="22" fill={fill} {...st} />
        {[[50, 54], [110, 54], [50, 114], [110, 114], [80, 84]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" fill="#1c1033" />)}
        <path d="M60 74 L72 80 M100 74 L88 80" stroke="#d94b6b" strokeWidth="4" strokeLinecap="round" />
      </g>);
      break;
  }
  return (
    <svg className={`monster ${enemy.boss ? 'is-boss' : ''} ${className}`} width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={enemy.name}>
      <defs>
        <linearGradient id={`mg${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="154" rx="46" ry="5" fill="#000" opacity="0.2" />
      {body}
    </svg>
  );
}
