import { useMemo, useState } from 'react';
import { useGame } from '../GameContext';
import { Btn, ConfirmModal, Panel, ScreenHeader } from '../components/common';
import { hashPin, repository } from '../../game/systems/storage';
import { LANDS } from '../../game/data/lands';
import { MISSIONS, MISSION_MAP } from '../../game/data/missions';
import { ALL_CATEGORIES, CATEGORY_MAP } from '../../game/math/engine';
import { BRANCH_NAMES, EDU_LEVELS, MISTAKE_NAMES, type EduLevel, type MistakeType, type SaveGame } from '../../game/types';
import { fmtTime } from './Stats';
import { T } from '../../game/i18n';

export function TeacherScreen() {
  const { teacher, setTeacher, go, save } = useGame();
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [err, setErr] = useState('');
  const back = save ? { id: 'hub' as const } : { id: 'title' as const };

  if (!authed) {
    const creating = !teacher.pinHash;
    const submit = async () => {
      if (!/^\d{4,8}$/.test(pin)) { setErr(T('PIN musi mieć od 4 do 8 cyfr.', 'The PIN must have 4 to 8 digits.')); return; }
      if (creating) {
        if (pin !== pin2) { setErr(T('PIN-y nie są identyczne.', `The PINs don't match.`)); return; }
        setTeacher({ ...teacher, pinHash: await hashPin(pin) });
        setAuthed(true);
      } else if ((await hashPin(pin)) === teacher.pinHash) setAuthed(true);
      else setErr(T('Nieprawidłowy PIN.', 'Wrong PIN.'));
      setPin(''); setPin2('');
    };
    return (
      <div className="screen narrow">
        <ScreenHeader title={T("Panel nauczyciela", "Teacher panel")} icon="🍎" back={back} />
        <Panel>
          <p>{creating ? T('Utwórz PIN nauczyciela. Bez niego uczniowie nie będą mieli dostępu do panelu.', `Create a teacher PIN. Without it, students won't have access to the panel.`) : T('Panel jest chroniony. Wprowadź PIN nauczyciela.', 'The panel is protected. Enter the teacher PIN.')}</p>
          <label className="field"><span>{T("PIN (4–8 cyfr)", "PIN (4–8 digits)")}</span><input type="password" inputMode="numeric" value={pin} autoFocus onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} /></label>
          {creating && <label className="field"><span>{T("Powtórz PIN", "Repeat PIN")}</span><input type="password" inputMode="numeric" value={pin2} onChange={(e) => setPin2(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} /></label>}
          {err && <p className="form-error" role="alert">⚠️ {err}</p>}
          <div className="row end"><Btn onClick={submit}>{creating ? T('Utwórz PIN', 'Create PIN') : T('Zaloguj', 'Log in')}</Btn></div>
        </Panel>
      </div>
    );
  }
  return <TeacherPanel onLogout={() => go(back)} />;
}

function TeacherPanel({ onLogout }: { onLogout: () => void }) {
  const { teacher, setTeacher, pushToast } = useGame();
  const [tab, setTab] = useState<'config' | 'results' | 'mission'>('results');
  const [catLevel, setCatLevel] = useState<EduLevel>('A');
  const [reset, setReset] = useState(false);
  const profiles = useMemo(() => repository.listProfiles().map((p) => repository.loadSave(p.id)).filter((s): s is SaveGame => !!s), []);
  const [detail, setDetail] = useState<string | null>(null);

  const toggleLand = (id: (typeof LANDS)[number]['id']) => {
    const on = teacher.enabledLands.includes(id);
    const next = on ? teacher.enabledLands.filter((l) => l !== id) : [...teacher.enabledLands, id];
    if (next.length === 0) { pushToast('⚠️', T('Co najmniej jedna kraina musi pozostać włączona.', 'At least one realm must stay enabled.')); return; }
    setTeacher({ ...teacher, enabledLands: next });
  };
  const toggleCat = (id: string) => setTeacher({ ...teacher, disabledCategories: teacher.disabledCategories.includes(id) ? teacher.disabledCategories.filter((c) => c !== id) : [...teacher.disabledCategories, id] });

  // analiza klasy
  const classMistakes: Record<string, number> = {};
  const classCats: Record<string, { ok: number; bad: number }> = {};
  for (const p of profiles) {
    for (const [k, n] of Object.entries(p.stats.mistakes)) classMistakes[k] = (classMistakes[k] ?? 0) + n;
    for (const [c, v] of Object.entries(p.stats.byCategory)) { classCats[c] ??= { ok: 0, bad: 0 }; classCats[c].ok += v.ok; classCats[c].bad += v.bad; }
  }
  const hardest = Object.entries(classCats).filter(([, v]) => v.ok + v.bad >= 3).map(([c, v]) => ({ c, rate: v.bad / (v.ok + v.bad), n: v.ok + v.bad, bad: v.bad })).sort((a, b) => b.rate - a.rate).slice(0, 6);
  const det = profiles.find((p) => p.profileId === detail);

  return (
    <div className="screen">
      <ScreenHeader title={T("Panel nauczyciela", "Teacher panel")} icon="🍎"><Btn variant="ghost" size="sm" onClick={onLogout}>{T("Wyloguj", "Log out")}</Btn></ScreenHeader>
      <div className="tabs" role="tablist">
        {([['results', T('Wyniki uczniów', 'Student results')], ['config', T('Ustawienia gry', 'Game settings')], ['mission', T('Misje i czas', 'Missions and time')]] as const).map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>)}
      </div>

      {tab === 'results' && (
        <>
          <Panel title={T("Uczniowie na tym urządzeniu", "Students on this device")} icon="👩‍🎓">
            {profiles.length === 0 ? <p className="muted">{T("Brak profili uczniów.", "No student profiles.")}</p> : (
              <div className="table-scroll"><table className="data-table">
                <thead><tr><th>{T("Uczeń", "Student")}</th><th>{T("Poziom edu.", "Edu. level")}</th><th>Lvl</th><th>{T("Zadania", "Tasks")}</th><th>{T("Poprawne", "Correct")}</th><th>%</th><th>Walki (W/P)</th><th>{T("Misje", "Missions")}</th><th>{T("Fragmenty", "Fragments")}</th><th>{T("Czas gry", "Playing time")}</th><th>{T("Dziś", "Today")}</th><th></th></tr></thead>
                <tbody>{profiles.map((p) => { const t = p.stats.correct + p.stats.wrong; return (
                  <tr key={p.profileId}><td><strong>{p.name}</strong></td><td>{EDU_LEVELS[p.eduLevel].short}</td><td>{p.level}</td><td>{t}</td><td>{p.stats.correct}</td><td>{t ? Math.round((p.stats.correct / t) * 100) : 0}%</td><td>{p.stats.battlesWon}/{p.stats.battlesLost}</td><td>{p.completedMissions.length}</td><td>{p.shards.length}/6</td><td>{fmtTime(p.stats.playSeconds)}</td><td>{fmtTime(p.playToday.seconds)}</td>
                    <td><Btn size="sm" variant="ghost" onClick={() => setDetail(p.profileId === detail ? null : p.profileId)}>{detail === p.profileId ? T('Ukryj', 'Hide') : T('Szczegóły', 'Details')}</Btn></td></tr>); })}</tbody>
              </table></div>
            )}
          </Panel>
          {det && (
            <Panel title={T(`Szczegóły: ${det.name}`, `Details: ${det.name}`)} icon="🔍">
              <div className="grid-2">
                <div>
                  <h4>{T("Wyniki w kategoriach", "Results by category")}</h4>
                  <table className="data-table"><thead><tr><th>{T("Kategoria", "Category")}</th><th>✔</th><th>✘</th><th>{T("Podp.", "Hints")}</th></tr></thead><tbody>
                    {Object.entries(det.stats.byCategory).map(([c, v]) => <tr key={c}><td>{CATEGORY_MAP[c]?.name ?? c}</td><td>{v.ok}</td><td>{v.bad}</td><td>{v.hints}</td></tr>)}
                  </tbody></table>
                </div>
                <div>
                  <h4>{T("Typy błędów", "Types of mistakes")}</h4>
                  <ul>{(Object.entries(det.stats.mistakes) as [MistakeType, number][]).filter(([, n]) => n).map(([k, n]) => <li key={k}>{MISTAKE_NAMES[k]}: <strong>{n}</strong></li>)}</ul>
                  <h4>{T("Ostatnie odpowiedzi", "Recent answers")}</h4>
                  <ul className="small">{det.history.slice(-10).reverse().map((h, i) => <li key={i}>{h.ok ? '✔' : '✘'} {CATEGORY_MAP[h.cat]?.name}{T(" · trudność ", " · difficulty ")}{h.diff}{h.hints ? T(` · podpowiedzi: ${h.hints}`, ` · hints: ${h.hints}`) : ''}{h.mistake ? ` · ${MISTAKE_NAMES[h.mistake]}` : ''}</li>)}</ul>
                </div>
              </div>
            </Panel>
          )}
          <div className="grid-2">
            <Panel title={T("Najczęstsze błędy w klasie", "Most common mistakes in the class")} icon="🔎">
              {Object.values(classMistakes).every((n) => !n) ? <p className="muted">{T("Brak danych o błędach.", "No mistake data.")}</p> :
                (Object.entries(classMistakes) as [MistakeType, number][]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([k, n]) => <div key={k} className="hbar"><span className="hbar-label">{MISTAKE_NAMES[k]}</span><div className="hbar-track bad"><div style={{ width: `${(n / Math.max(...Object.values(classMistakes))) * 100}%` }} /></div><span className="small">{n}</span></div>)}
            </Panel>
            <Panel title={T("Najtrudniejsze tematy", "Hardest topics")} icon="📉">
              {hardest.length === 0 ? <p className="muted">{T('Za mało danych (min. 3 odpowiedzi w kategorii).', 'Not enough data (min. 3 answers per category).')}</p> :
                <table className="data-table"><thead><tr><th>{T("Temat", "Topic")}</th><th>{T("Błędy", "Mistakes")}</th><th>{T("Odsetek błędów", "Error rate")}</th></tr></thead><tbody>{hardest.map((h) => <tr key={h.c}><td>{CATEGORY_MAP[h.c]?.name}</td><td>{h.bad}/{h.n}</td><td>{Math.round(h.rate * 100)}%</td></tr>)}</tbody></table>}
            </Panel>
          </div>
        </>
      )}

      {tab === 'config' && (
        <div className="grid-2">
          <Panel title={T("Poziom i trudność", "Level and difficulty")} icon="🎓">
            <label className="field"><span>{T("Poziom edukacyjny dla wszystkich uczniów", "Education level for all students")}</span>
              <select value={teacher.forcedLevel ?? ''} onChange={(e) => setTeacher({ ...teacher, forcedLevel: (e.target.value || null) as EduLevel | null })}>
                <option value="">{T("Wybór ucznia", "Student's choice")}</option>
                {(Object.keys(EDU_LEVELS) as EduLevel[]).map((l) => <option key={l} value={l}>{EDU_LEVELS[l].name}</option>)}
              </select>
            </label>
            <label className="field"><span>{T("Poziom trudności zadań", "Task difficulty")}</span>
              <select value={teacher.difficultyMod} onChange={(e) => setTeacher({ ...teacher, difficultyMod: +e.target.value as -1 | 0 | 1 })}>
                <option value={-1}>{T("Łatwiejszy (−1)", "Easier (−1)")}</option><option value={0}>{T("Standardowy", "Standard")}</option><option value={1}>{T("Trudniejszy (+1)", "Harder (+1)")}</option>
              </select>
            </label>
            <h4>{T("Krainy", "Realms")}</h4>
            {LANDS.map((l) => <label key={l.id} className="check"><input type="checkbox" checked={teacher.enabledLands.includes(l.id)} onChange={() => toggleLand(l.id)} /> {l.name}</label>)}
            <p className="small muted">{T("Wyłączona kraina jest pomijana w kolejności odblokowywania.", "A disabled realm is skipped in the unlocking order.")}</p>
          </Panel>
          <Panel title={T("Działy matematyki", "Branches of mathematics")} icon="📚">
            <div className="tabs small-tabs">{(Object.keys(EDU_LEVELS) as EduLevel[]).map((l) => <button key={l} className={catLevel === l ? 'on' : ''} onClick={() => setCatLevel(l)}>{EDU_LEVELS[l].short}</button>)}</div>
            {Object.entries(ALL_CATEGORIES.filter((c) => c.level === catLevel).reduce<Record<string, typeof ALL_CATEGORIES>>((a, c) => { (a[c.branch] ??= []).push(c); return a; }, {})).map(([br, list]) => (
              <div key={br}><h4>{BRANCH_NAMES[br as keyof typeof BRANCH_NAMES]}</h4>{list.map((c) => <label key={c.id} className="check"><input type="checkbox" checked={!teacher.disabledCategories.includes(c.id)} onChange={() => toggleCat(c.id)} /> {c.name}</label>)}</div>
            ))}
            <p className="small muted">{T("Jeśli w danym miejscu wyłączysz wszystkie działy, gra użyje domyślnych, by nie zablokować postępu.", "If you disable all topics for a place, the game will use the defaults so progress is never blocked.")}</p>
          </Panel>
        </div>
      )}

      {tab === 'mission' && (
        <div className="grid-2">
          <Panel title={T("Uruchom konkretną misję", "Launch a specific mission")} icon="🎯">
            <p className="small">{T("Wybrana misja pojawi się na ekranie głównym każdego ucznia i będzie dostępna niezależnie od postępów.", "The selected mission will appear on every student's home screen and will be available regardless of progress.")}</p>
            <label className="field"><span>{T("Misja", "Mission")}</span>
              <select value={teacher.assignedMission ?? ''} onChange={(e) => setTeacher({ ...teacher, assignedMission: e.target.value || null })}>
                <option value="">{T("— brak —", "— none —")}</option>
                {MISSIONS.map((m) => <option key={m.id} value={m.id}>{m.land ? LANDS.find((l) => l.id === m.land)?.name + ' – ' : ''}{m.title}</option>)}
              </select>
            </label>
            {teacher.assignedMission && <p>{T("Aktualnie: ", "Currently: ")}<strong>{MISSION_MAP[teacher.assignedMission].title}</strong></p>}
          </Panel>
          <Panel title={T("Czas gry", "Playing time")} icon="⏱️">
            <label className="field"><span>{T("Dzienny limit czasu gry (minuty, 0 = bez limitu)", "Daily playing time limit (minutes, 0 = no limit)")}</span>
              <input type="number" min={0} max={300} value={teacher.dailyLimitMin} onChange={(e) => setTeacher({ ...teacher, dailyLimitMin: Math.max(0, Math.min(300, +e.target.value || 0)) })} />
            </label>
            <p className="small muted">{T("Po przekroczeniu limitu gra wyświetli komunikat o przerwie. Odblokować ją można PIN-em nauczyciela.", "When the limit is exceeded the game shows a break message. It can be unlocked with the teacher PIN.")}</p>
          </Panel>
          <Panel title={T("Bezpieczeństwo", "Security")} icon="🔐">
            <Btn variant="danger" onClick={() => setReset(true)}>{T("Usuń PIN nauczyciela", "Delete teacher PIN")}</Btn>
          </Panel>
        </div>
      )}
      {reset && <ConfirmModal title={T("Usunąć PIN?", "Delete the PIN?")} danger text={<p>{T("Przy następnym wejściu do panelu trzeba będzie utworzyć nowy PIN.", "A new PIN will have to be created the next time the panel is opened.")}</p>} onCancel={() => setReset(false)} onConfirm={() => { setTeacher({ ...teacher, pinHash: null }); setReset(false); onLogout(); }} />}
    </div>
  );
}
