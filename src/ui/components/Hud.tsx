import { useGame, useSave } from '../GameContext';
import { Avatar } from '../art/Avatar';
import { Bar, Crystals, LangSwitch, ThemeSwitch, XpBar } from './common';
import { playerStats } from '../../game/systems/progression';
import { MISSION_MAP } from '../../game/data/missions';
import { EDU_LEVELS } from '../../game/types';
import { T } from '../../game/i18n';

export function Hud() {
  const { go, screen } = useGame();
  const save = useSave();
  const st = playerStats(save);
  const active = save.activeMission ? MISSION_MAP[save.activeMission] : null;
  const nav: { id: 'hub' | 'map' | 'inventory' | 'journal'; icon: string; label: string }[] = [
    { id: 'hub', icon: '🏠', label: 'Start' },
    { id: 'map', icon: '🗺️', label: T('Mapa', 'Map') },
    { id: 'inventory', icon: '🎒', label: T('Ekwipunek', 'Inventory') },
    { id: 'journal', icon: '📜', label: T('Dziennik', 'Journal') },
  ];
  return (
    <div className="hud">
      <button className="hud-avatar" onClick={() => go({ id: 'character' })} aria-label={T("Profil postaci", "Character profile")}>
        <Avatar look={save.appearance} size={44} />
        <span className="hud-level">{save.level}</span>
      </button>
      <div className="hud-info">
        <div className="hud-name">{save.name} <span className="muted small">· {EDU_LEVELS[save.eduLevel].short}</span></div>
        <XpBar xp={save.xp} level={save.level} />
      </div>
      <div className="hud-bars">
        <Bar value={st.maxHp} max={st.maxHp} kind="hp" label="HP" />
        <Bar value={st.maxMp} max={st.maxMp} kind="mp" label="MP" />
      </div>
      <Crystals n={save.crystals} />
      {active && <button className="hud-mission" onClick={() => go({ id: 'mission', missionId: active.id })} title={T("Kontynuuj misję", "Continue mission")}>🎯 <span>{active.title}</span></button>}
      <div className="hud-switches">
        <ThemeSwitch compact />
        <LangSwitch compact />
      </div>
      <nav className="hud-nav" aria-label={T("Nawigacja", "Navigation")}>
        {nav.map((n) => (
          <button key={n.id} className={`hud-nav-btn ${screen.id === n.id ? 'active' : ''}`} onClick={() => go({ id: n.id })}>
            <span aria-hidden>{n.icon}</span><span className="hud-nav-label">{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
