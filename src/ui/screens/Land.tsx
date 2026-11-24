import { useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Btn, Panel, ScreenHeader } from '../components/common';
import { LandDecor } from '../art/Scenery';
import { Monster } from '../art/Monster';
import { LAND_MAP } from '../../game/data/lands';
import { ENEMY_MAP } from '../../game/data/enemies';
import { lockReason, missionsForLand, missionStatus, landProgress, isLandUnlocked } from '../../game/systems/missions';
import { addXp, checkAchievements, giveItem, log, recordAnswer } from '../../game/systems/progression';
import { createTask, pickCategory } from '../../game/math/engine';
import { effectiveDifficulty } from '../../game/systems/progression';
import type { LandId, LocationDef, Task } from '../../game/types';
import { TaskCard } from '../tasks/TaskCard';
import { BattleView } from '../components/BattleView';
import { T } from '../../game/i18n';

const KIND_LABEL: Record<LocationDef['kind'], string> = { start: T('Punkt startowy', 'Starting point'), explore: T('Miejsce eksploracji', 'Place to explore'), mission: T('Miejsce misji', 'Mission site'), boss: T('Siedziba bossa', 'Boss lair') };
const STATUS_LABEL = { locked: T('🔒 zablokowana', '🔒 locked'), available: T('⭐ dostępna', '⭐ available'), active: T('▶ w toku', '▶ in progress'), done: T('✔ ukończona', '✔ completed') };

export function LandScreen({ landId }: { landId: LandId }) {
  const { go, teacher, update } = useGame();
  const save = useSave();
  const land = LAND_MAP[landId];
  const [sel, setSel] = useState<string>(land.locations[0].id);
  const missions = missionsForLand(landId);
  const pr = landProgress(save, landId);
  if (!isLandUnlocked(save, landId, teacher)) {
    return <div className="screen"><ScreenHeader title={land.name} back={{ id: 'map' }} /><Panel><p>{T("Ta kraina jest zablokowana.", "This realm is locked.")}</p></Panel></div>;
  }
  const select = (loc: LocationDef) => {
    setSel(loc.id);
    if (!save.discovered.includes(loc.id)) {
      update((d, ev) => {
        if (d.discovered.includes(loc.id)) return;
        d.discovered.push(loc.id);
        const xp = addXp(d, 15, ev);
        ev.push({ type: 'info', text: T(`Odkryto miejsce: ${loc.name} (+${xp} XP)`, `Place discovered: ${loc.name} (+${xp} XP)`), icon: '🔍' });
        checkAchievements(d, teacher, ev);
      });
    }
  };
  const loc = land.locations.find((l) => l.id === sel)!;
  const locMissions = missions.filter((m) => m.location === loc.id);
  const pathD = 'M' + land.locations.map((l) => `${l.x * 10} ${l.y * 6}`).join(' L');
  return (
    <div className="screen">
      <ScreenHeader title={land.name} icon="🧭" back={{ id: 'map' }} subtitle={T(`${land.subtitle} · misje ${pr.done}/${pr.total}`, `${land.subtitle} · missions ${pr.done}/${pr.total}`)} />
      <div className="land-layout">
        <div className="land-scene-wrap">
          <svg viewBox="0 0 1000 600" className="land-scene" role="group" aria-label={T(`Kraina ${land.name}`, `Realm ${land.name}`)}>
            <defs><linearGradient id={`sky-${land.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={land.theme.sky[0]} /><stop offset="1" stopColor={land.theme.sky[1]} /></linearGradient></defs>
            <rect width="1000" height="600" fill={`url(#sky-${land.id})`} />
            <LandDecor land={land.id} />
            <path d={pathD} stroke="#fff" strokeWidth="8" strokeDasharray="2 16" strokeLinecap="round" fill="none" opacity="0.9" />
            {land.locations.map((l) => {
              const ms = missions.filter((m) => m.location === l.id).map((m) => missionStatus(save, m, teacher));
              const hasAvail = ms.some((s) => s === 'available' || s === 'active');
              const allDone = ms.length > 0 && ms.every((s) => s === 'done');
              const disc = save.discovered.includes(l.id);
              return (
                <g key={l.id} className={`loc-node ${sel === l.id ? 'selected' : ''} ${l.kind}`} transform={`translate(${l.x * 10} ${l.y * 6})`} role="button" tabIndex={0}
                  aria-label={`${l.name} – ${KIND_LABEL[l.kind]}`} onClick={() => select(l)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(l); } }}>
                  <circle r={l.kind === 'boss' ? 40 : 32} fill={l.kind === 'boss' ? '#3b0d24' : '#fff'} stroke={land.theme.dark} strokeWidth="4" className="loc-circle" />
                  <text y="11" textAnchor="middle" fontSize={l.kind === 'boss' ? 36 : 30}>{l.icon}</text>
                  {hasAvail && <g transform="translate(26 -26)"><circle r="13" fill="#ffd36e" stroke="#7a4b00" strokeWidth="2" className="pulse" /><text y="5" textAnchor="middle" fontSize="15" fontWeight="900">!</text></g>}
                  {allDone && <g transform="translate(26 -26)"><circle r="12" fill="#3fa34d" stroke="#fff" strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="13" fill="#fff" fontWeight="900">✓</text></g>}
                  {l.kind === 'explore' && <g transform="translate(-26 -26)"><circle r="12" fill="#2b9fc0" stroke="#fff" strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="12">🔍</text></g>}
                  <g transform="translate(0 56)"><rect x={-l.name.length * 4.6 - 10} y="-15" width={l.name.length * 9.2 + 20} height="26" rx="13" fill="#1c1033" opacity={disc ? 0.85 : 0.55} /><text textAnchor="middle" y="4" fontSize="15" fontWeight="800" fill="#fff">{disc ? l.name : '???'}</text></g>
                </g>
              );
            })}
          </svg>
        </div>
        <Panel className="land-side">
          <div className="loc-head"><span className="loc-icon" aria-hidden>{loc.icon}</span><div><h2>{loc.name}</h2><span className="tag">{KIND_LABEL[loc.kind]}</span></div></div>
          <p>{loc.desc}</p>
          {loc.kind === 'explore' && (
            <div className="explore-box">
              <p className="small muted">{T("Eksploruj okolicę: możesz znaleźć skrzynię z zagadką, starożytną tablicę lub natknąć się na wędrującego potwora.", "Explore the area: you may find a chest with a riddle, an ancient tablet or run into a wandering monster.")}</p>
              <Btn variant="gold" onClick={() => go({ id: 'encounter', land: landId, locationId: loc.id })}>{T("🔍 Eksploruj", "🔍 Explore")}</Btn>
            </div>
          )}
          {loc.kind === 'start' && (
            <div className="explore-box">
              <p className="small">{T("Przeciwnicy tej krainy:", "Enemies of this realm:")}</p>
              <div className="enemy-row">{land.enemies.map((e) => <div key={e} className="enemy-mini" title={ENEMY_MAP[e].desc}><Monster enemy={ENEMY_MAP[e]} size={64} /><span className="small">{ENEMY_MAP[e].name}{save.defeated[e] ? ' ✔' : ''}</span></div>)}</div>
            </div>
          )}
          {locMissions.length > 0 && <h3>{T("Misje w tym miejscu", "Missions at this place")}</h3>}
          {locMissions.map((m) => {
            const st = missionStatus(save, m, teacher);
            return (
              <div key={m.id} className={`mission-card status-${st}`}>
                <div className="row between"><strong>{m.kind === 'side' ? '🔸 ' : m.id.endsWith('_boss') ? '👑 ' : '⭐ '}{m.title}</strong><span className="small">{STATUS_LABEL[st]}</span></div>
                <p className="small">{m.desc}</p>
                <p className="small"><strong>{T("Cel:", "Goal:")}</strong> {m.goal}</p>
                <p className="small"><strong>{T("Nagroda:", "Reward:")}</strong> {m.reward.xp} XP · {m.reward.crystals} 💎{m.reward.items?.length ? T(' · przedmiot', ' · item') : ''}</p>
                {st === 'locked' ? <p className="small locked-note">{lockReason(save, m, teacher)}</p>
                  : st === 'done' ? <Btn size="sm" variant="ghost" onClick={() => go({ id: 'mission', missionId: m.id })}>Zagraj ponownie (bez nagrody)</Btn>
                    : <Btn variant="gold" onClick={() => go({ id: 'mission', missionId: m.id })}>{st === 'active' ? T('Kontynuuj ▶', 'Continue ▶') : T('Rozpocznij ▶', 'Start ▶')}</Btn>}
              </div>
            );
          })}
          {locMissions.length === 0 && loc.kind !== 'explore' && loc.kind !== 'start' && <p className="muted small">{T("Brak misji w tym miejscu.", "No missions at this place.")}</p>}
        </Panel>
      </div>
    </div>
  );
}

type Encounter = { kind: 'chest' | 'tablet'; task: Task } | { kind: 'enemy'; enemy: string };

export function EncounterScreen({ landId, locationId }: { landId: LandId; locationId: string }) {
  const { go, teacher, update } = useGame();
  const save = useSave();
  const land = LAND_MAP[landId];
  const loc = land.locations.find((l) => l.id === locationId)!;
  const newTask = () => createTask(pickCategory(land.topics[save.eduLevel], teacher.disabledCategories), effectiveDifficulty(land.difficulty, teacher));
  const roll = (): Encounter => {
    const r = Math.random();
    if (r < 0.4) return { kind: 'chest', task: newTask() };
    if (r < 0.65) return { kind: 'tablet', task: newTask() };
    return { kind: 'enemy', enemy: land.enemies[Math.floor(Math.random() * land.enemies.length)] };
  };
  const [enc, setEnc] = useState<Encounter>(roll);
  const [done, setDone] = useState<null | { ok: boolean; text: string }>(null);
  const back = () => go({ id: 'land', land: landId });

  if (enc.kind === 'enemy') {
    return (
      <div className="screen">
        <ScreenHeader title={T(`${loc.name} – spotkanie!`, `${loc.name} – encounter!`)} icon="⚔️" />
        <BattleView enemyId={enc.enemy} intro={T(`Podczas eksploracji miejsca „${loc.name}” zaatakował cię ${ENEMY_MAP[enc.enemy].name}!`, `While exploring “${loc.name}” you were attacked by ${ENEMY_MAP[enc.enemy].name}!`)} onFinish={back} />
      </div>
    );
  }
  const isChest = enc.kind === 'chest';
  return (
    <div className="screen narrow">
      <ScreenHeader title={loc.name} icon={isChest ? '🧰' : '🗿'} back={{ id: 'land', land: landId }} />
      <Panel className="encounter-intro">
        <p>{isChest ? T('🧰 Znajdujesz magiczną skrzynię! Jej zamek otworzy się tylko po poprawnym rozwiązaniu zadania.', '🧰 You find a magic chest! Its lock will open only after you solve the task correctly.') : T('🗿 Natrafiasz na starożytną tablicę z zagadką. Jej odczytanie przyniesie ci wiedzę (bonusowe XP).', '🗿 You come across an ancient tablet with a riddle. Reading it will give you knowledge (bonus XP).')}</p>
      </Panel>
      <TaskCard key={enc.task.id} task={enc.task}
          onAnswer={(ok, hints, mistake) => {
            let res = { xp: 0, crystals: 0 }; let extra = '';
            update((d, ev) => {
              res = recordAnswer(d, enc.task, ok, hints, mistake, ev);
              if (ok) {
                if (isChest) {
                  const c = 5 + Math.floor(Math.random() * 10);
                  d.crystals += c; res.crystals += c;
                  extra = T(`Skrzynia się otwiera: +${c} 💎`, `The chest opens: +${c} 💎`);
                  if (Math.random() < 0.35) { const it = Math.random() < 0.6 ? 'potion_hp' : Math.random() < 0.5 ? 'potion_mp' : 'crystal_shield'; giveItem(d, it, ev); extra += T(' i przedmiot!', ' and an item!'); }
                } else {
                  const bonus = addXp(d, Math.round(enc.task.points * 0.5), ev);
                  res.xp += bonus;
                  extra = T(`Tablica zdradza sekret: +${bonus} XP bonusu.`, `The tablet reveals a secret: +${bonus} bonus XP.`);
                }
                log(d, T(`Eksploracja: ${loc.name}`, `Exploration: ${loc.name}`));
              } else extra = isChest ? T('Zamek się zacina… Możesz spróbować z innym zamkiem.', 'The lock is stuck… You can try another lock.') : T('Napis blednie… Spróbuj odczytać inną tablicę.', 'The writing fades… Try reading another tablet.');
              checkAchievements(d, teacher, ev);
            });
            setDone({ ok, text: extra });
            return { ...res, extra };
          }}
          onContinue={() => { if (!done?.ok) { setEnc({ kind: enc.kind, task: newTask() }); setDone(null); } else back(); }}
          continueLabel={done && !done.ok ? T('Spróbuj ponownie', 'Try again') : T('Wróć do krainy', 'Back to the realm')} />
      {done && <div className="row center gap"><Btn variant="ghost" onClick={back}>{T("Wróć do krainy", "Back to the realm")}</Btn><Btn variant="secondary" onClick={() => { setEnc(roll()); setDone(null); }}>{T("🔍 Eksploruj dalej", "🔍 Keep exploring")}</Btn></div>}
    </div>
  );
}
