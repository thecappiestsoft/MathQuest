import { useState } from 'react';
import { useGame } from '../GameContext';
import { Btn, ConfirmModal, LangSwitch, Modal, Panel, ThemeSwitch } from '../components/common';
import { Avatar } from '../art/Avatar';
import { Monster } from '../art/Monster';
import { hashPin, repository } from '../../game/systems/storage';
import { EDU_LEVELS, type EduLevel } from '../../game/types';
import { ENEMY_MAP } from '../../game/data/enemies';
import { createTask } from '../../game/math/engine';
import { TaskCard } from '../tasks/TaskCard';
import { T } from '../../game/i18n';

export function TitleScreen() {
  const { go } = useGame();
  return (
    <div className="title-screen">
      <div className="title-lang"><ThemeSwitch /><LangSwitch /></div>
      <div className="title-stars" aria-hidden>{['π', '∑', '√', '∞', '%', '½', 'x²', 'Δ', '∠', 'log'].map((s, i) => <span key={i} style={{ left: `${(i * 9.7 + 4) % 96}%`, top: `${(i * 23 + 7) % 80}%`, animationDelay: `${i * 0.6}s` }}>{s}</span>)}</div>
      <div className="title-hero">
        <Monster enemy={ENEMY_MAP['goblin']} size={130} className="title-monster left" />
        <div>
          <h1 className="logo">Math<span>Quest</span></h1>
          <p className="tagline">{T("Przywróć Moc Liczb. Uratuj Akademię Matemagii.", "Restore the Power of Numbers. Save the Academy of Mathemagic.")}</p>
        </div>
        <Monster enemy={ENEMY_MAP['trygonometryczny_smok']} size={130} className="title-monster right" />
      </div>
      <Avatar look={{ robe: '#6d4bd8', hat: 'pointy', aura: '#5cc8ff', pet: 'owl', spell: 'sparks' }} size={150} casting />
      <div className="title-buttons">
        <Btn size="lg" variant="gold" onClick={() => go({ id: 'profiles' })} autoFocus>{T("▶ Rozpocznij przygodę", "▶ Start the adventure")}</Btn>
        <Btn variant="ghost" onClick={() => go({ id: 'teacher' })}>{T("🍎 Panel nauczyciela", "🍎 Teacher panel")}</Btn>
      </div>
      <p className="title-story">
        {T('Podczas ceremonii rozpoczęcia nauki w Akademii Matemagii pradawna ', 'During the opening ceremony at the Academy of Mathemagic the ancient ')}<strong>{T('Moc Liczb', 'Power of Numbers')}</strong>{T(' rozpadła się na sześć fragmentów. Krainy utraciły równowagę, a świat opanowały matematyczne potwory. Tylko ty możesz je powstrzymać – rozwiązując zadania!', ' shattered into six fragments. The realms lost their balance and mathematical monsters overran the world. Only you can stop them – by solving tasks!')}
      </p>
    </div>
  );
}

export function ProfilesScreen() {
  const { go, loadProfile } = useGame();
  const [profiles, setProfiles] = useState(() => repository.listProfiles());
  const [del, setDel] = useState<string | null>(null);
  return (
    <div className="screen narrow">
      <h1 className="center">{T("Wybierz profil", "Choose a profile")}</h1>
      <p className="center muted">{T("Każdy uczeń ma własny zapis postępów na tym urządzeniu.", "Each student has their own saved progress on this device.")}</p>
      <div className="profile-list">
        {profiles.map((p) => (
          <div key={p.id} className="profile-card">
            <button className="profile-main" onClick={() => loadProfile(p.id)}>
              <span className="profile-icon" aria-hidden>{EDU_LEVELS[p.eduLevel].icon}</span>
              <span><strong>{p.name}</strong><br /><span className="muted small">{EDU_LEVELS[p.eduLevel].name}{T(" · poziom ", " · level ")}{p.level}{T(" · fragmenty ", " · fragments ")}{p.shards}/6</span></span>
            </button>
            <button className="icon-btn" aria-label={T(`Usuń profil ${p.name}`, `Delete profile ${p.name}`)} onClick={() => setDel(p.id)}>🗑️</button>
          </div>
        ))}
        <button className="profile-card profile-new" onClick={() => go({ id: 'level', first: true })}>{T("＋ Nowy profil", "＋ New profile")}</button>
      </div>
      <div className="row center"><Btn variant="ghost" onClick={() => go({ id: 'title' })}>{T("← Ekran tytułowy", "← Title screen")}</Btn></div>
      {del && <ConfirmModal title={T("Usunąć profil?", "Delete profile?")} danger confirmLabel={T("Usuń", "Delete")} text={<p>{T("Wszystkie postępy tego profilu zostaną trwale usunięte.", "All progress of this profile will be permanently deleted.")}</p>}
        onCancel={() => setDel(null)} onConfirm={() => { repository.deleteSave(del); setProfiles(repository.listProfiles()); setDel(null); }} />}
    </div>
  );
}

export function LevelSelectScreen() {
  const { go, createProfile, teacher } = useGame();
  const [name, setName] = useState('');
  const [level, setLevel] = useState<EduLevel | null>(teacher.forcedLevel);
  const [err, setErr] = useState('');
  const start = () => {
    if (name.trim().length < 2) { setErr(T('Imię bohatera musi mieć co najmniej 2 znaki.', 'The hero name must have at least 2 characters.')); return; }
    if (!level) { setErr(T('Wybierz poziom edukacyjny.', 'Choose an education level.')); return; }
    createProfile(name.trim().slice(0, 20), level);
  };
  return (
    <div className="screen narrow">
      <h1 className="center">{T("Nowy adept Akademii", "New Academy adept")}</h1>
      <Panel>
        <label className="field"><span>{T("Imię bohatera", "Hero name")}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder={T("np. Ola", "e.g. Alex")} autoFocus onKeyDown={(e) => e.key === 'Enter' && start()} />
        </label>
        <h3>{T("Wybierz poziom edukacyjny", "Choose your education level")}</h3>
        {teacher.forcedLevel && <p className="muted">{T("Nauczyciel ustawił poziom: ", "The teacher has set the level: ")}{EDU_LEVELS[teacher.forcedLevel].name}.</p>}
        <div className="level-cards">
          {(Object.keys(EDU_LEVELS) as EduLevel[]).map((l) => (
            <button key={l} disabled={!!teacher.forcedLevel && teacher.forcedLevel !== l} className={`level-card ${level === l ? 'is-selected' : ''}`} onClick={() => setLevel(l)} aria-pressed={level === l}>
              <span className="level-icon" aria-hidden>{EDU_LEVELS[l].icon}</span>
              <strong>{EDU_LEVELS[l].name}</strong>
              <span className="muted small">{EDU_LEVELS[l].desc}</span>
            </button>
          ))}
        </div>
        <p className="muted small">{T("Poziom możesz później zmienić w ustawieniach.", "You can change the level later in the settings.")}</p>
        {err && <p className="form-error" role="alert">⚠️ {err}</p>}
        <div className="row gap end">
          <Btn variant="ghost" onClick={() => go({ id: 'profiles' })}>{T("Anuluj", "Cancel")}</Btn>
          <Btn size="lg" onClick={start}>{T("Rozpocznij naukę →", "Start learning →")}</Btn>
        </div>
      </Panel>
    </div>
  );
}

const TUTORIAL = [
  { icon: '🏰', title: T('Witaj w Akademii Matemagii!', 'Welcome to the Academy of Mathemagic!'), text: T('Moc Liczb rozpadła się na 6 fragmentów ukrytych w sześciu krainach. Każdą krainę strzeże boss, którego pokonasz tylko dzięki matematyce.', 'The Power of Numbers has broken into 6 fragments hidden in six realms. Each realm is guarded by a boss you can only defeat with mathematics.') },
  { icon: '🗺️', title: T('Mapa i misje', 'Map and missions'), text: T('Na mapie świata wybierasz krainę. W krainie znajdziesz misje (⭐), miejsca do eksploracji (🔍) i siedzibę bossa (👑). Ukończ misje, by zmierzyć się z bossem.', 'On the world map you choose a realm. In each realm you will find missions (⭐), places to explore (🔍) and the boss lair (👑). Complete the missions to face the boss.') },
  { icon: '⚔️', title: T('Walka', 'Battle'), text: T('W walce wybierasz atak, a potem rozwiązujesz zadanie. Poprawna odpowiedź rani przeciwnika, błędna – pozwala mu zaatakować. Co 3 tury wróg używa ataku specjalnego – poprawna odpowiedź osłabi go o połowę!', 'In battle you choose an attack and then solve a task. A correct answer hurts the enemy, a wrong one lets it attack. Every 3 turns the enemy uses a special attack – a correct answer halves it!') },
  { icon: '💡', title: T('Podpowiedzi', 'Hints'), text: T('Gdy utkniesz – skorzystaj z pomocy: Wskazówka → Podpowiedź → Pełne rozwiązanie. Każda obniża nagrodę, ale nigdy nie blokuje postępu. Po każdym zadaniu zobaczysz pełne rozwiązanie.', 'When you get stuck – use help: Hint → Clue → Full solution. Each one lowers the reward but never blocks your progress. After every task you will see the full solution.') },
  { icon: '🎒', title: T('Rozwój', 'Progress'), text: T('Za zadania i walki zdobywasz XP i Kryształy Wiedzy 💎. Awansujesz, odblokowujesz umiejętności, przedmioty i stroje. Spróbuj teraz zadania próbnego!', 'Tasks and battles earn you XP and Crystals of Knowledge 💎. You level up and unlock skills, items and outfits. Try a practice task now!') },
];

export function TutorialScreen() {
  const { go, save, update } = useGame();
  const [step, setStep] = useState(0);
  const [practice, setPractice] = useState(false);
  const [task] = useState(() => {
    const lvl = save?.eduLevel ?? 'A';
    return createTask(lvl === 'A' ? 'a_arith' : lvl === 'B' ? 'b_powers' : 'c_formulas', 1);
  });
  const finish = () => { update((d) => { d.tutorialDone = true; }); go({ id: 'hub' }); };
  const t = TUTORIAL[step];
  if (practice) {
    return (
      <div className="screen narrow">
        <h1 className="center">{T("Zadanie próbne", "Practice task")}</h1>
        <TaskCard task={task} onAnswer={() => ({ extra: T('To było zadanie treningowe – w grze za takie zadania zdobywasz XP i kryształy.', 'That was a practice task – in the game such tasks earn you XP and crystals.') })} onContinue={finish} continueLabel={T("Do Akademii", "To the Academy")} />
      </div>
    );
  }
  return (
    <div className="screen narrow">
      <Panel className="tutorial">
        <div className="tutorial-icon" aria-hidden>{t.icon}</div>
        <h2>{t.title}</h2>
        <p>{t.text}</p>
        <div className="dots" aria-label={T(`Krok ${step + 1} z ${TUTORIAL.length}`, `Step ${step + 1} of ${TUTORIAL.length}`)}>{TUTORIAL.map((_, i) => <span key={i} className={i === step ? 'on' : ''} />)}</div>
        <div className="row gap between">
          <Btn variant="ghost" onClick={finish}>{T("Pomiń samouczek", "Skip tutorial")}</Btn>
          <div className="row gap">
            {step > 0 && <Btn variant="secondary" onClick={() => setStep(step - 1)}>{T("← Wstecz", "← Back")}</Btn>}
            {step < TUTORIAL.length - 1 ? <Btn onClick={() => setStep(step + 1)} autoFocus>{T("Dalej →", "Next →")}</Btn> : <Btn variant="gold" onClick={() => setPractice(true)}>{T("Zadanie próbne →", "Practice task →")}</Btn>}
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function TimeLockModal({ onUnlock }: { onUnlock: () => void }) {
  const { teacher } = useGame();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const tryUnlock = async () => {
    if (teacher.pinHash && (await hashPin(pin)) === teacher.pinHash) onUnlock();
    else setErr(T('Nieprawidłowy PIN.', 'Wrong PIN.'));
  };
  return (
    <Modal title={T("Czas gry na dziś minął", "Playing time for today is over")}>
      <p>{T(`Nauczyciel ustawił dzienny limit czasu gry (${teacher.dailyLimitMin} min). Odpocznij i wróć jutro – Akademia na ciebie poczeka! 🌙`, `Your teacher has set a daily playing time limit (${teacher.dailyLimitMin} min). Take a rest and come back tomorrow – the Academy will wait for you! 🌙`)}</p>
      <label className="field"><span>🍎 PIN nauczyciela (odblokowanie)</span><input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && tryUnlock()} /></label>
      {err && <p className="form-error">{err}</p>}
      <div className="row end"><Btn variant="ghost" onClick={tryUnlock}>{T("Odblokuj", "Unlock")}</Btn></div>
    </Modal>
  );
}
