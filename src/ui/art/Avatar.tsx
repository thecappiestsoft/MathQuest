import { useId } from 'react';
import type { Appearance } from '../../game/types';
import { T } from '../../game/i18n';

const SPELL_COLORS: Record<string, string> = { sparks: '#ffe066', fire: '#ff7a3d', stars: '#b6e3ff', digits: '#7dffb2', bubbles: '#ff9ff3' };

export function Avatar({ look, size = 160, casting = false, className = '' }: { look: Appearance; size?: number; casting?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const robe = look.robe;
  const spell = SPELL_COLORS[look.spell] ?? '#ffe066';
  return (
    <svg className={`avatar ${className}`} width={size} height={size * 1.25} viewBox="0 0 128 160" role="img" aria-label={T("Postać gracza", "Player character")}>
      <defs>
        <linearGradient id={`robe${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={robe} />
          <stop offset="1" stopColor={robe} stopOpacity="0.75" />
        </linearGradient>
        <radialGradient id={`aura${uid}`}>
          <stop offset="0" stopColor={look.aura === 'rainbow' ? '#fff' : look.aura} stopOpacity="0.55" />
          <stop offset="1" stopColor={look.aura === 'rainbow' ? '#ff6ad5' : look.aura} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`rainbow${uid}`} x1="0" x2="1">
          {['#ff5e5e', '#ffb35e', '#ffee5e', '#6dff8a', '#5ec8ff', '#b06bff'].map((c, i) => <stop key={c} offset={i / 5} stopColor={c} />)}
        </linearGradient>
      </defs>
      {look.aura !== 'none' && (
        <g className="aura-pulse">
          <ellipse cx="64" cy="92" rx="58" ry="66" fill={`url(#aura${uid})`} />
          {look.aura === 'rainbow' && <ellipse cx="64" cy="92" rx="54" ry="62" fill="none" stroke={`url(#rainbow${uid})`} strokeWidth="3" opacity="0.7" />}
        </g>
      )}
      <ellipse cx="64" cy="152" rx="34" ry="6" fill="#000" opacity="0.18" />
      <g className="avatar-body">
        {/* peleryna i szata */}
        <path d="M30 150 L42 78 Q64 66 86 78 L98 150 Z" fill={`url(#robe${uid})`} stroke="#1c1033" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M64 80 L64 150" stroke="#1c1033" strokeOpacity="0.25" strokeWidth="2" />
        <path d="M44 112 Q64 120 84 112" stroke="#ffd36e" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="64" cy="116" r="4" fill="#ffd36e" stroke="#1c1033" strokeWidth="1.5" />
        {/* ręka z różdżką */}
        <path d="M86 92 Q100 98 104 86" stroke={robe} strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M86 92 Q100 98 104 86" stroke="#1c1033" strokeOpacity="0.3" strokeWidth="2" fill="none" />
        <circle cx="104" cy="85" r="5" fill="#ffd9b8" stroke="#1c1033" strokeWidth="1.5" />
        <line x1="103" y1="86" x2="116" y2="56" stroke="#7a4b24" strokeWidth="4" strokeLinecap="round" />
        <circle className={casting ? 'wand-tip casting' : 'wand-tip'} cx="116" cy="55" r="5" fill={spell} />
        {casting && <circle cx="116" cy="55" r="12" fill={spell} opacity="0.35" className="wand-burst" />}
        {/* głowa */}
        <circle cx="64" cy="58" r="22" fill="#ffd9b8" stroke="#1c1033" strokeWidth="2.5" />
        <path d="M44 52 Q48 40 64 40 Q80 40 84 52 Q76 46 64 47 Q52 46 44 52Z" fill="#5a3a22" />
        <circle cx="56" cy="60" r="3" fill="#1c1033" />
        <circle cx="72" cy="60" r="3" fill="#1c1033" />
        <circle cx="57" cy="59" r="1" fill="#fff" />
        <circle cx="73" cy="59" r="1" fill="#fff" />
        <path d="M57 69 Q64 74 71 69" stroke="#1c1033" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="51" cy="66" r="3" fill="#ff9e9e" opacity="0.6" />
        <circle cx="77" cy="66" r="3" fill="#ff9e9e" opacity="0.6" />
        <Hat kind={look.hat} robe={robe} />
      </g>
      <Pet kind={look.pet} />
    </svg>
  );
}

function Hat({ kind, robe }: { kind: string; robe: string }) {
  const stroke = { stroke: '#1c1033', strokeWidth: 2.5, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'hood':
      return <path d="M38 64 Q36 30 64 26 Q92 30 90 64 Q84 44 64 42 Q44 44 38 64Z" fill={robe} {...stroke} />;
    case 'grad':
      return (<g><path d="M30 40 L64 28 L98 40 L64 52Z" fill="#26213d" {...stroke} /><rect x="50" y="42" width="28" height="8" fill="#26213d" /><path d="M96 40 L96 56" stroke="#ffd36e" strokeWidth="2.5" /><circle cx="96" cy="58" r="3" fill="#ffd36e" /></g>);
    case 'star':
      return (<g><path d="M40 44 Q64 50 88 44 L70 8 Q64 2 60 10Z" fill="#1f2b6b" {...stroke} /><ellipse cx="64" cy="44" rx="30" ry="7" fill="#1f2b6b" {...stroke} /><path d="M66 16 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffe066" /><circle cx="56" cy="32" r="2" fill="#fff" /><circle cx="76" cy="36" r="1.6" fill="#fff" /></g>);
    case 'crown':
      return (<g><path d="M44 42 L44 24 L54 34 L64 20 L74 34 L84 24 L84 42Z" fill="#ffcf3f" {...stroke} /><circle cx="64" cy="33" r="3.5" fill="#e0245e" /><circle cx="51" cy="37" r="2.5" fill="#3fb6ff" /><circle cx="77" cy="37" r="2.5" fill="#3fdc7f" /></g>);
    default:
      return (<g><path d="M40 44 Q64 50 88 44 L68 4 Q62 0 60 8Z" fill={robe} {...stroke} /><ellipse cx="64" cy="44" rx="30" ry="7" fill={robe} {...stroke} /><path d="M44 42 Q64 47 84 42" stroke="#ffd36e" strokeWidth="3.5" fill="none" /><text x="62" y="30" fontSize="11" fill="#ffd36e" fontWeight="800" textAnchor="middle">π</text></g>);
  }
}

function Pet({ kind }: { kind: string }) {
  if (kind === 'none') return null;
  return (
    <g className="pet" transform="translate(4 112)">
      {kind === 'owl' && (<g><ellipse cx="16" cy="26" rx="13" ry="15" fill="#a87b4f" stroke="#1c1033" strokeWidth="2" /><circle cx="11" cy="20" r="5" fill="#fff" stroke="#1c1033" strokeWidth="1.5" /><circle cx="21" cy="20" r="5" fill="#fff" stroke="#1c1033" strokeWidth="1.5" /><circle cx="11" cy="20" r="2" fill="#1c1033" /><circle cx="21" cy="20" r="2" fill="#1c1033" /><path d="M14 25 L16 29 L18 25Z" fill="#ffb02e" /><text x="16" y="38" fontSize="8" textAnchor="middle" fill="#fff" fontWeight="800">π</text></g>)}
      {kind === 'cat' && (<g><ellipse cx="16" cy="30" rx="12" ry="10" fill="#f3a05b" stroke="#1c1033" strokeWidth="2" /><circle cx="16" cy="18" r="9" fill="#f3a05b" stroke="#1c1033" strokeWidth="2" /><path d="M8 13 L9 4 L14 10Z M24 13 L23 4 L18 10Z" fill="#f3a05b" stroke="#1c1033" strokeWidth="1.5" /><circle cx="13" cy="18" r="1.5" fill="#1c1033" /><circle cx="19" cy="18" r="1.5" fill="#1c1033" /><text x="16" y="34" fontSize="9" textAnchor="middle" fill="#7a3d0b" fontWeight="800">Σ</text></g>)}
      {kind === 'dragon' && (<g><path d="M4 30 Q2 18 12 16 L28 14 Q34 22 26 32 Z" fill="#4fd18b" stroke="#1c1033" strokeWidth="2" /><path d="M12 18 L6 6 L18 14Z" fill="#2fa86a" stroke="#1c1033" strokeWidth="1.5" /><circle cx="24" cy="20" r="2" fill="#1c1033" /><text x="15" y="29" fontSize="9" textAnchor="middle" fill="#0b4d2b" fontWeight="800">Δ</text></g>)}
      {kind === 'snail' && (<g><path d="M2 36 Q16 34 32 36 L30 30 Q16 30 4 30Z" fill="#e8c9a0" stroke="#1c1033" strokeWidth="1.5" /><circle cx="16" cy="24" r="10" fill="#f6b2d6" stroke="#1c1033" strokeWidth="2" /><path d="M16 24 m0 -6 a6 6 0 1 1 -5 8 a4 4 0 1 1 4 -5 a2 2 0 1 1 -1 2" fill="none" stroke="#a23b7a" strokeWidth="1.5" /><path d="M30 31 L33 22 M30 31 L28 22" stroke="#1c1033" strokeWidth="1.5" /></g>)}
    </g>
  );
}
