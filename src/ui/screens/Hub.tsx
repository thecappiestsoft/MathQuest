import { useGame, useSave } from '../GameContext';
import { Avatar } from '../art/Avatar';
import { Btn, Panel } from '../components/common';
import { LANDS, LAND_MAP } from '../../game/data/lands';
import { MISSIONS, MISSION_MAP } from '../../game/data/missions';
import { claimDaily, dailyMissions, dailyValue, missionStatus } from '../../game/systems/missions';
import { playerStats, xpToNext } from '../../game/systems/progression';
import { EDU_LEVELS } from '../../game/types';
import { T } from '../../game/i18n';

export function HubScreen() {
  const { go, teacher, update } = useGame();
  const save = useSave();
  const st = playerStats(save);
  const assigned = teacher.assignedMission ? MISSION_MAP[teacher.assignedMission] : null;
  const current = save.activeMission ? MISSION_MAP[save.activeMission]
    : MISSIONS.find((m) => m.kind === 'main' && ['available', 'active'].includes(missionStatus(save, m, teacher)));
  const dailies = dailyMissions();
  const tiles: { icon: string; label: string; desc: string; to: Parameters<typeof go>[0] }[] = [
    { icon: '🗺️', label: T('Mapa świata', 'World map'), desc: T('Wybierz krainę', 'Choose a realm'), to: { id: 'map' } },
    { icon: '📜', label: T('Dziennik misji', 'Mission journal'), desc: T('Główne, poboczne, dzienne', 'Main, side, daily'), to: { id: 'journal' } },
    { icon: '🎒', label: T('Ekwipunek', 'Inventory'), desc: T('Przedmioty i sklep', 'Items and shop'), to: { id: 'inventory' } },
    { icon: '🧙', label: T('Postać', 'Character'), desc: T('Statystyki i wygląd', 'Stats and appearance'), to: { id: 'character' } },
    { icon: '📚', label: T('Biblioteka zadań', 'Task library'), desc: T('Trening dowolnego działu', 'Practise any topic'), to: { id: 'practice' } },
    { icon: '🏆', label: T('Osiągnięcia', 'Achievements'), desc: T(`${Object.keys(save.achievements).length} zdobytych`, `${Object.keys(save.achievements).length} earned`), to: { id: 'achievements' } },
    { icon: '📊', label: T('Statystyki', 'Statistics'), desc: T('Twoje postępy', 'Your progress'), to: { id: 'stats' } },
    { icon: '⚙️', label: T('Ustawienia', 'Settings'), desc: T('Dźwięk, poziom, dostępność', 'Sound, level, accessibility'), to: { id: 'settings' } },
  ];
  return (
    <div className="screen hub">
      <div className="hub-top">
        <Panel className="hub-hero">
          <div className="hub-avatar"><Avatar look={save.appearance} size={150} /></div>
          <div className="hub-hero-info">
            <h1>{save.name}</h1>
            <p className="muted">{EDU_LEVELS[save.eduLevel].icon} {EDU_LEVELS[save.eduLevel].name}{T(" · Poziom ", " · Level ")}{save.level}</p>
            <p className="small">XP: {save.xp} / {xpToNext(save.level)} · ❤️ {st.maxHp} HP · 🔷 {st.maxMp} MP · ⚔️ {st.atk} · 🛡️ {st.def}</p>
            <div className="shards" aria-label={T("Fragmenty Mocy Liczb", "Fragments of the Power of Numbers")}>
              {LANDS.map((l) => <span key={l.id} className={`shard ${save.shards.includes(l.id) ? 'on' : ''}`} title={`${l.shardName}${save.shards.includes(l.id) ? T(' – zdobyty', ' – obtained') : ''}`} style={{ ['--c' as string]: l.theme.accent }}>◆</span>)}
              <span className="muted small"> {save.shards.length}{T("/6 fragmentów Mocy Liczb", "/6 fragments of the Power of Numbers")}</span>
            </div>
          </div>
        </Panel>
        <Panel className="hub-mission" title={T("Aktualna misja", "Current mission")} icon="🎯">
          {current ? (
            <>
              <h3>{current.title}</h3>
              <p className="muted small">{current.land ? LAND_MAP[current.land].name : T('Misja specjalna', 'Special mission')}</p>
              <p>{current.goal}</p>
              <Btn variant="gold" onClick={() => go({ id: 'mission', missionId: current.id })}>{save.missionProgress[current.id] ? T('Kontynuuj ▶', 'Continue ▶') : T('Rozpocznij ▶', 'Start ▶')}</Btn>
            </>
          ) : save.completedMissions.includes('final_entropion')
            ? <p>{T("Entropion pokonany! Możesz dalej trenować, wykonywać misje dzienne i zbierać osiągnięcia. 🌈", "Entropion is defeated! You can keep training, doing daily missions and collecting achievements. 🌈")}</p>
            : <p>{T("Sprawdź mapę świata – czekają nowe przygody!", "Check the world map – new adventures await!")}</p>}
          {assigned && missionStatus(save, assigned, teacher) !== 'done' && (
            <div className="assigned">{T("🍎 Misja od nauczyciela: ", "🍎 Mission from the teacher: ")}<strong>{assigned.title}</strong> <Btn size="sm" onClick={() => go({ id: 'mission', missionId: assigned.id })}>Start</Btn></div>
          )}
        </Panel>
      </div>
      <div className="tiles">
        {tiles.map((t) => (
          <button key={t.label} className="tile" onClick={() => go(t.to)}>
            <span className="tile-icon" aria-hidden>{t.icon}</span><strong>{t.label}</strong><span className="muted small">{t.desc}</span>
          </button>
        ))}
      </div>
      <Panel title={T("Misje dzienne", "Daily missions")} icon="📅">
        <div className="daily-list">
          {dailies.map((d) => {
            const v = Math.min(d.target, dailyValue(save, d));
            const claimed = save.daily.claimed.includes(d.id);
            return (
              <div key={d.id} className={`daily ${claimed ? 'done' : ''}`}>
                <div><strong>{d.title}</strong><div className="muted small">{d.desc}</div></div>
                <div className="daily-progress"><div className="mini-bar"><div style={{ width: `${(v / d.target) * 100}%` }} /></div><span className="small">{v}/{d.target}</span></div>
                <span className="small">+{d.reward.xp} XP · +{d.reward.crystals} 💎</span>
                {claimed ? <span className="tag">{T("Odebrano ✔", "Claimed ✔")}</span> : <Btn size="sm" variant="gold" disabled={v < d.target} onClick={() => update((s, ev) => { claimDaily(s, d, teacher, ev); })}>{T("Odbierz", "Claim")}</Btn>}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
