import { useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Btn, Empty, Panel, ScreenHeader } from '../components/common';
import { MISSIONS } from '../../game/data/missions';
import { LAND_MAP } from '../../game/data/lands';
import { ACHIEVEMENTS } from '../../game/data/achievements';
import { claimDaily, dailyMissions, dailyValue, lockReason, missionStatus } from '../../game/systems/missions';
import type { MissionKind } from '../../game/types';
import { T, locale } from '../../game/i18n';

const TABS: { id: MissionKind; label: string }[] = [{ id: 'main', label: T('Główne', 'Main') }, { id: 'side', label: T('Poboczne', 'Side') }, { id: 'daily', label: T('Dzienne', 'Daily') }, { id: 'special', label: T('Specjalne', 'Special') }];
const ST = { locked: T('🔒 Zablokowana', '🔒 Locked'), available: T('⭐ Dostępna', '⭐ Available'), active: T('▶ W toku', '▶ In progress'), done: T('✔ Ukończona', '✔ Completed') };

export function JournalScreen() {
  const { go, teacher, update } = useGame();
  const save = useSave();
  const [tab, setTab] = useState<MissionKind>('main');
  const [showDone, setShowDone] = useState(true);
  const list = MISSIONS.filter((m) => m.kind === tab || (tab === 'special' && teacher.assignedMission === m.id && m.kind !== 'special'))
    .filter((m) => m.land === null || teacher.enabledLands.includes(m.land))
    .filter((m) => showDone || missionStatus(save, m, teacher) !== 'done');
  return (
    <div className="screen">
      <ScreenHeader title={T("Dziennik misji", "Mission journal")} icon="📜" back={{ id: 'hub' }} />
      <div className="tabs" role="tablist">{TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>{t.label}</button>)}</div>
      {tab !== 'daily' && <label className="check"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} />{T(" Pokaż ukończone", " Show completed")}</label>}
      {tab === 'daily' ? (
        <Panel title={T("Misje dzienne (odnawiają się codziennie)", "Daily missions (renewed every day)")} icon="📅">
          {dailyMissions().map((d) => {
            const v = Math.min(d.target, dailyValue(save, d));
            const claimed = save.daily.claimed.includes(d.id);
            return (
              <div key={d.id} className={`mission-card ${claimed ? 'status-done' : ''}`}>
                <div className="row between"><strong>{d.title}</strong><span className="small">{v}/{d.target}</span></div>
                <p className="small">{d.desc}{T(" Nagroda: ", " Reward: ")}{d.reward.xp} XP · {d.reward.crystals} 💎</p>
                <div className="mini-bar"><div style={{ width: `${(v / d.target) * 100}%` }} /></div>
                {claimed ? <span className="tag">{T("Odebrano ✔", "Claimed ✔")}</span> : <Btn size="sm" variant="gold" disabled={v < d.target} onClick={() => update((s, ev) => { claimDaily(s, d, teacher, ev); })}>{T("Odbierz nagrodę", "Claim reward")}</Btn>}
              </div>
            );
          })}
        </Panel>
      ) : list.length === 0 ? <Empty icon="📭" text={T("Brak misji w tej kategorii.", "No missions in this category.")} /> : (
        <div className="mission-grid">
          {list.map((m) => {
            const st = missionStatus(save, m, teacher);
            const stage = save.missionProgress[m.id] ?? 0;
            return (
              <div key={m.id} className={`mission-card status-${st}`}>
                <div className="row between"><strong>{m.title}</strong><span className="small">{ST[st]}</span></div>
                <p className="small muted">{m.land ? LAND_MAP[m.land].name : T('Akademia', 'Academy')}{teacher.assignedMission === m.id ? T(' · 🍎 zadana przez nauczyciela', ' · 🍎 assigned by the teacher') : ''}</p>
                <p className="small">{m.desc}</p>
                <p className="small"><strong>{T("Cel:", "Goal:")}</strong> {m.goal}</p>
                <p className="small"><strong>{T("Nagroda:", "Reward:")}</strong> {m.reward.xp} XP · {m.reward.crystals} 💎</p>
                {st === 'active' && <div className="mini-bar"><div style={{ width: `${(stage / m.stages.length) * 100}%` }} /></div>}
                {st === 'locked' ? <p className="small locked-note">{lockReason(save, m, teacher)}</p>
                  : <Btn size="sm" variant={st === 'done' ? 'ghost' : 'gold'} onClick={() => go({ id: 'mission', missionId: m.id })}>{st === 'done' ? T('Powtórz', 'Replay') : st === 'active' ? T('Kontynuuj', 'Continue') : T('Rozpocznij', 'Start')}</Btn>}
              </div>
            );
          })}
        </div>
      )}
      <Panel title={T("Kronika przygody", "Adventure chronicle")} icon="🕮">
        <ul className="chronicle">{save.log.slice().reverse().slice(0, 25).map((l, i) => <li key={i}><span className="muted small">{new Date(l.t).toLocaleString(locale())}</span> {l.text}</li>)}</ul>
      </Panel>
    </div>
  );
}

export function AchievementsScreen() {
  const save = useSave();
  const got = Object.keys(save.achievements).length;
  return (
    <div className="screen">
      <ScreenHeader title={T("Osiągnięcia", "Achievements")} icon="🏆" back={{ id: 'hub' }} subtitle={T(`Zdobyto ${got} z ${ACHIEVEMENTS.length}`, `Earned ${got} of ${ACHIEVEMENTS.length}`)} />
      <div className="ach-grid">
        {ACHIEVEMENTS.map((a) => {
          const t = save.achievements[a.id];
          const pr = a.progress?.(save);
          return (
            <div key={a.id} className={`ach ${t ? 'on' : ''}`}>
              <div className="ach-medal" style={{ ['--c' as string]: a.color }} aria-hidden>{a.icon}</div>
              <div>
                <strong>{a.name}</strong>
                <p className="small">{a.desc}</p>
                {t ? <p className="small muted">{T("Zdobyte ", "Earned ")}{new Date(t).toLocaleDateString(locale())}</p>
                  : pr ? <div className="ach-progress"><div className="mini-bar"><div style={{ width: `${(pr[0] / pr[1]) * 100}%` }} /></div><span className="small">{pr[0]}/{pr[1]}</span></div> : <p className="small muted">{T("Jeszcze nie zdobyte", "Not earned yet")}</p>}
                <p className="small muted">{T("Nagroda: ", "Reward: ")}{a.reward.xp ? `${a.reward.xp} XP ` : ''}{a.reward.crystals ? `${a.reward.crystals} 💎` : ''}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
