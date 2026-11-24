import { useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Btn, ConfirmModal, LangSwitch, Panel, ScreenHeader, ThemeSwitch } from '../components/common';
import { newSave, repository } from '../../game/systems/storage';
import { EDU_LEVELS, type EduLevel } from '../../game/types';
import { T } from '../../game/i18n';

export function SettingsScreen() {
  const { settings, setSettings, update, teacher, go, logout } = useGame();
  const save = useSave();
  const [confirm, setConfirm] = useState<null | 'reset' | 'level' | 'delete'>(null);
  const [pendingLevel, setPendingLevel] = useState<EduLevel | null>(null);
  const [resetText, setResetText] = useState('');
  const toggle = (k: 'sound' | 'reduceMotion' | 'highContrast') => setSettings({ ...settings, [k]: !settings[k] });
  return (
    <div className="screen narrow">
      <ScreenHeader title={T("Ustawienia", "Settings")} icon="⚙️" back={{ id: 'hub' }} />
      <Panel title={T("Język", "Language")} icon="🌐">
        <div className="row gap wrap"><LangSwitch /><span className="small muted">{T("Polski / English – zmiana języka obejmuje całą grę, także treść zadań.", "Polski / English – the language change applies to the whole game, including task content.")}</span></div>
      </Panel>
      <Panel title={T("Motyw", "Theme")} icon="🎨">
        <div className="row gap wrap"><ThemeSwitch /><span className="small muted">{T("Jasny lub ciemny wygląd całej gry. Bez wyboru gra stosuje motyw systemu.", "Light or dark look for the whole game. Without a choice the game follows your system theme.")}</span></div>
      </Panel>
      <Panel title={T("Dźwięk i wygląd", "Sound and appearance")} icon="🎛️">
        <label className="switch"><input type="checkbox" checked={settings.sound} onChange={() => toggle('sound')} /><span>{T("🔊 Dźwięki", "🔊 Sound")}</span></label>
        <label className="switch"><input type="checkbox" checked={settings.reduceMotion} onChange={() => toggle('reduceMotion')} /><span>{T("🐢 Ogranicz animacje", "🐢 Reduce animations")}</span></label>
        <label className="switch"><input type="checkbox" checked={settings.highContrast} onChange={() => toggle('highContrast')} /><span>{T("🌓 Wysoki kontrast", "🌓 High contrast")}</span></label>
        <label className="field"><span>{T("🔠 Rozmiar tekstu: ", "🔠 Text size: ")}{Math.round(settings.textScale * 100)}%</span>
          <input type="range" min={0.9} max={1.4} step={0.05} value={settings.textScale} onChange={(e) => setSettings({ ...settings, textScale: +e.target.value })} />
        </label>
      </Panel>
      <Panel title={T("Poziom edukacyjny", "Education level")} icon="🎓">
        {teacher.forcedLevel ? <p>{T("Poziom ustawiony przez nauczyciela: ", "Level set by the teacher: ")}<strong>{EDU_LEVELS[teacher.forcedLevel].name}</strong>.</p> : (
          <div className="level-cards small-cards">
            {(Object.keys(EDU_LEVELS) as EduLevel[]).map((l) => (
              <button key={l} className={`level-card ${save.eduLevel === l ? 'is-selected' : ''}`} aria-pressed={save.eduLevel === l} onClick={() => { if (l !== save.eduLevel) { setPendingLevel(l); setConfirm('level'); } }}>
                <span className="level-icon" aria-hidden>{EDU_LEVELS[l].icon}</span><strong>{EDU_LEVELS[l].name}</strong>
              </button>
            ))}
          </div>
        )}
        <p className="small muted">{T("Zmiana poziomu zmienia zakres zadań we wszystkich krainach. Postępy zostają zachowane.", "Changing the level changes the range of tasks in all realms. Your progress is kept.")}</p>
      </Panel>
      <Panel title={T("Profil", "Profile")} icon="👤">
        <div className="row gap wrap">
          <Btn variant="secondary" onClick={logout}>{T("🔄 Zmień profil", "🔄 Switch profile")}</Btn>
          <Btn variant="secondary" onClick={() => go({ id: 'tutorial' })}>{T("📖 Powtórz samouczek", "📖 Replay tutorial")}</Btn>
          <Btn variant="ghost" onClick={() => go({ id: 'teacher' })}>{T("🍎 Panel nauczyciela", "🍎 Teacher panel")}</Btn>
          <Btn variant="danger" onClick={() => setConfirm('reset')}>{T("♻️ Resetuj postępy", "♻️ Reset progress")}</Btn>
          <Btn variant="danger" onClick={() => setConfirm('delete')}>{T("🗑️ Usuń profil", "🗑️ Delete profile")}</Btn>
        </div>
      </Panel>
      {confirm === 'level' && pendingLevel && (
        <ConfirmModal title={T("Zmienić poziom edukacyjny?", "Change the education level?")} text={<p>{T("Nowy poziom: ", "New level: ")}<strong>{EDU_LEVELS[pendingLevel].name}</strong>{T(". Zadania we wszystkich krainach zostaną dopasowane do tego poziomu.", ". Tasks in all realms will be adjusted to this level.")}</p>}
          onCancel={() => setConfirm(null)} onConfirm={() => { update((d) => { d.eduLevel = pendingLevel; d.log.push({ t: Date.now(), text: T(`Zmiana poziomu na: ${EDU_LEVELS[pendingLevel].name}`, `Level changed to: ${EDU_LEVELS[pendingLevel].name}`) }); }); setConfirm(null); }} />
      )}
      {confirm === 'reset' && (
        <ConfirmModal title={T("Zresetować wszystkie postępy?", "Reset all progress?")} danger confirmLabel={T("Resetuj", "Reset")} onCancel={() => { setConfirm(null); setResetText(''); }}
          text={<><p>{T("Utracisz poziom, przedmioty, misje i statystyki profilu ", "You will lose the level, items, missions and statistics of the profile ")}<strong>{save.name}</strong>{T(". Tej operacji nie można cofnąć.", ". This cannot be undone.")}</p>
            <label className="field"><span>{T("Wpisz ", "Type ")}<strong>RESET</strong>{T(", aby potwierdzić:", " to confirm:")}</span><input value={resetText} onChange={(e) => setResetText(e.target.value)} /></label></>}
          onConfirm={() => {
            if (resetText.trim().toUpperCase() !== 'RESET') return;
            update((d) => { const fresh = newSave(d.name, d.eduLevel); Object.assign(d, { ...fresh, profileId: d.profileId, createdAt: d.createdAt, tutorialDone: true }); });
            setConfirm(null); setResetText(''); go({ id: 'hub' });
          }} />
      )}
      {confirm === 'delete' && (
        <ConfirmModal title={T("Usunąć profil?", "Delete profile?")} danger confirmLabel={T("Usuń", "Delete")} text={<p>{T("Profil ", "The profile ")}<strong>{save.name}</strong>{T(" zostanie trwale usunięty z tego urządzenia.", " will be permanently deleted from this device.")}</p>}
          onCancel={() => setConfirm(null)} onConfirm={() => { repository.deleteSave(save.profileId); setConfirm(null); logout(); }} />
      )}
    </div>
  );
}
