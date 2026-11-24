import { useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Btn, Panel, ScreenHeader } from '../components/common';
import { LANDS, LAND_MAP } from '../../game/data/lands';
import { bossAvailable, isLandEnabled, isLandUnlocked, landProgress, missionStatus } from '../../game/systems/missions';
import { Castle, Dice, FloatIsland, Mountain, Planet, Star, Tower, Tree, Wheel } from '../art/Scenery';
import { DIFFICULTY_NAMES, type LandId } from '../../game/types';
import { MISSION_MAP } from '../../game/data/missions';
import { T } from '../../game/i18n';

const W = 1000, H = 640;

function LandIllustration({ id }: { id: LandId }) {
  switch (id) {
    case 'dolina': return (<g><ellipse rx="120" ry="70" fill="#7ccf6a" stroke="#24603a" strokeWidth="4" /><Tree x={-70} y={-5} /><Tree x={-40} y={20} s={0.8} /><Tree x={60} y={25} s={0.9} /><Castle x={30} y={-10} s={0.6} /><path d="M-90 30 Q-60 10 -20 30" stroke="#9e9e9e" strokeWidth="6" fill="none" /></g>);
    case 'wyspy': return (<g><FloatIsland x={-50} y={-40} w={84} /><FloatIsland x={45} y={-62} w={70} /><FloatIsland x={40} y={0} w={64} /><path d="M-50 -30 L-50 20" stroke="#c9f3ff" strokeWidth="8" opacity="0.8" /></g>);
    case 'gory': return (<g><ellipse rx="125" ry="60" cy="20" fill="#b59b7d" stroke="#4b3a6b" strokeWidth="4" /><Mountain x={-50} y={30} s={1.3} c="#a68bd8" /><Mountain x={30} y={35} s={1.7} c="#8f74c8" /><Mountain x={85} y={40} s={1} c="#b49ce0" /></g>);
    case 'miasto': return (<g><ellipse rx="120" ry="55" cy="25" fill="#9aa6c9" stroke="#3b3f63" strokeWidth="4" /><Tower x={-60} y={40} h={50} sym="x" /><Tower x={-20} y={40} h={80} sym="=" /><Tower x={25} y={40} h={60} sym="y" /><Tower x={65} y={40} h={45} sym="ƒ" /></g>);
    case 'kosmos': return (<g><circle r="90" fill="#2d2266" stroke="#7ee0ff" strokeWidth="4" />{[[-50, -40], [40, -60], [60, 30], [-30, 50], [0, -10], [-70, 10]].map(([x, y], i) => <Star key={i} x={x} y={y} r={2.5} />)}<Planet x={-25} y={-15} r={22} c="#ff9f43" /><Planet x={45} y={30} r={14} c="#7ee0ff" ring={false} /></g>);
    case 'twierdza': return (<g><ellipse rx="115" ry="62" cy="20" fill="#a36b5b" stroke="#4d2433" strokeWidth="4" /><g stroke="#4d2433" strokeWidth="2.5"><rect x="-45" y="-40" width="90" height="60" fill="#d9a28c" /><rect x="-58" y="-60" width="22" height="80" fill="#c98f79" /><rect x="36" y="-60" width="22" height="80" fill="#c98f79" /><path d="M-62 -60 L-47 -82 L-32 -60Z M32 -60 L47 -82 L62 -60Z" fill="#d94b6b" /></g><Wheel x={0} y={-12} r={18} /><Dice x={-80} y={30} /><Dice x={80} y={34} s={0.9} /></g>);
  }
}

export function WorldMapScreen() {
  const { go, teacher, update } = useGame();
  const save = useSave();
  const [sel, setSel] = useState<LandId | null>(null);
  const land = sel ? LAND_MAP[sel] : null;
  const enter = (id: LandId) => {
    update((d, ev) => {
      if (!d.visitedLands.includes(id)) { d.visitedLands.push(id); ev.push({ type: 'info', text: T(`Odkryto krainę: ${LAND_MAP[id].name}`, `Realm discovered: ${LAND_MAP[id].name}`), icon: '🧭' }); }
    });
    go({ id: 'land', land: id });
  };
  return (
    <div className="screen">
      <ScreenHeader title={T("Mapa świata", "World map")} icon="🗺️" back={{ id: 'hub' }} subtitle={T("Kliknij krainę, aby zobaczyć szczegóły.", "Click a realm to see its details.")} />
      <div className="map-layout">
        <div className="world-map-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} className="world-map" role="group" aria-label={T("Mapa świata", "World map")}>
            <defs>
              <radialGradient id="sea" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#7fd3f0" /><stop offset="1" stopColor="#2a6fb0" /></radialGradient>
              <pattern id="waves" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 15 Q15 5 30 15 T60 15" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" fill="none" /></pattern>
            </defs>
            <rect width={W} height={H} fill="url(#sea)" rx="24" />
            <rect width={W} height={H} fill="url(#waves)" rx="24" />
            <path d={`M${LANDS.map((l) => `${l.mapPos.x * 10} ${l.mapPos.y * 6.4}`).join(' L')}`} stroke="#fff3c4" strokeWidth="6" strokeDasharray="4 14" strokeLinecap="round" fill="none" opacity="0.85" />
            <g transform="translate(920 560)" opacity="0.85"><circle r="38" fill="#fff6dd" stroke="#7a5c3e" strokeWidth="3" /><path d="M0 -32 L8 0 L0 32 L-8 0Z" fill="#d94b6b" /><path d="M-32 0 L0 -8 L32 0 L0 8Z" fill="#7a5c3e" /><text y="-40" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">N</text></g>
            <text x="40" y="60" fontFamily="Cinzel, serif" fontSize="34" fontWeight="800" fill="#fff" opacity="0.9">{T("Świat Matemagii", "World of Mathemagic")}</text>
            {LANDS.map((l) => {
              const enabled = isLandEnabled(l.id, teacher);
              const unlocked = isLandUnlocked(save, l.id, teacher);
              const pr = landProgress(save, l.id);
              const x = l.mapPos.x * 10, y = l.mapPos.y * 6.4;
              const boss = bossAvailable(save, l.id, teacher) && !pr.bossDone;
              const ringR = 70, circ = 2 * Math.PI * ringR;
              return (
                <g key={l.id} className={`map-land ${unlocked ? '' : 'locked'} ${sel === l.id ? 'selected' : ''}`} transform={`translate(${x} ${y})`}
                  role="button" tabIndex={0} aria-label={`${l.name}${unlocked ? '' : T(' (zablokowana)', ' (locked)')}`}
                  onClick={() => setSel(l.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(l.id); } }}
                  onDoubleClick={() => unlocked && enter(l.id)}>
                  <circle r="95" fill="transparent" />
                  <g transform="scale(0.85)" className="map-land-art"><LandIllustration id={l.id} /></g>
                  {unlocked && <circle r={ringR} fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="7" transform="translate(0 0)" />}
                  {unlocked && <circle r={ringR} fill="none" stroke="#ffd36e" strokeWidth="7" strokeDasharray={`${(pr.done / pr.total) * circ} ${circ}`} transform="rotate(-90)" strokeLinecap="round" />}
                  {!unlocked && <g><circle r="30" fill="#1c1033" opacity="0.75" /><text y="10" textAnchor="middle" fontSize="28">{enabled ? '🔒' : '⛔'}</text></g>}
                  {pr.bossDone && <text x="52" y="-50" fontSize="30" className="shard-glow">💠</text>}
                  {boss && <text x="50" y="-50" fontSize="28">👑</text>}
                  <g transform="translate(0 92)"><rect x="-90" y="-18" width="180" height="32" rx="16" fill="#1c1033" opacity="0.8" /><text textAnchor="middle" y="4" fontSize="17" fontWeight="800" fill="#fff">{l.name}</text></g>
                </g>
              );
            })}
          </svg>
        </div>
        <Panel className="map-side">
          {land ? (() => {
            const enabled = isLandEnabled(land.id, teacher);
            const unlocked = isLandUnlocked(save, land.id, teacher);
            const pr = landProgress(save, land.id);
            return (
              <div>
                <h2 style={{ color: land.theme.accent }}>{land.name}</h2>
                <p className="muted">{land.subtitle}</p>
                <p>{land.desc}</p>
                <ul className="facts">
                  <li>📚 <strong>{T("Tematy:", "Topics:")}</strong> {land.topicNames[save.eduLevel]}</li>
                  <li>⚖️ <strong>{T("Trudność:", "Difficulty:")}</strong> {'★'.repeat(land.difficulty)}{'☆'.repeat(3 - land.difficulty)} ({DIFFICULTY_NAMES[land.difficulty]})</li>
                  <li>📜 <strong>{T("Ukończone misje:", "Missions completed:")}</strong> {pr.done} / {pr.total}</li>
                  <li>👑 <strong>Boss:</strong> {pr.bossDone ? T('pokonany ✔', 'defeated ✔') : bossAvailable(save, land.id, teacher) ? T('dostępny!', 'available!') : T('niedostępny – ukończ misje główne', 'unavailable – complete the main missions')}</li>
                  <li>💠 <strong>{land.shardName}:</strong> {save.shards.includes(land.id) ? 'zdobyty' : T('jeszcze nie', 'not yet')}</li>
                </ul>
                {!enabled ? <p className="form-error">{T("⛔ Kraina wyłączona przez nauczyciela.", "⛔ This realm has been disabled by the teacher.")}</p>
                  : unlocked ? <Btn size="lg" variant="gold" onClick={() => enter(land.id)}>{T("Wejdź do krainy →", "Enter the realm →")}</Btn>
                    : <p className="locked-note">{T("🔒 Pokonaj bossa poprzedniej krainy, aby odblokować.", "🔒 Defeat the boss of the previous realm to unlock it.")}</p>}
              </div>
            );
          })() : (
            <div>
              <h2>{T("Wybierz krainę", "Choose a realm")}</h2>
              <p className="muted">{T("Każda kraina to inny dział matematyki. Złoty pierścień pokazuje postęp misji, 👑 oznacza dostępnego bossa, a 💠 – zdobyty fragment Mocy Liczb.", "Each realm is a different branch of mathematics. The golden ring shows mission progress, 👑 marks an available boss, and 💠 an obtained fragment of the Power of Numbers.")}</p>
              {['available', 'active'].includes(missionStatus(save, MISSION_MAP['final_entropion'], teacher)) && (
                <div className="final-call"><p>{T("💠 Masz wszystkie fragmenty! Czas na finałową bitwę.", "💠 You have all the fragments! Time for the final battle.")}</p><Btn variant="gold" onClick={() => go({ id: 'mission', missionId: 'final_entropion' })}>⚡ {MISSION_MAP['final_entropion'].title}</Btn></div>
              )}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
