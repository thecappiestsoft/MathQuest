import { useEffect, useRef, useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Avatar } from '../art/Avatar';
import { Monster } from '../art/Monster';
import { Bar, Btn } from './common';
import { TaskCard } from '../tasks/TaskCard';
import { ENEMY_MAP } from '../../game/data/enemies';
import { LAND_MAP } from '../../game/data/lands';
import { ITEM_MAP } from '../../game/data/items';
import { battleRewards, cancelSkill, CHARGE_TURNS, chooseSkill, createBattle, resolveTurn, useBattleItem, type BattleState } from '../../game/systems/battle';
import { addXp, checkAchievements, log, recordAnswer, SKILLS } from '../../game/systems/progression';
import type { Task } from '../../game/types';
import { sfx } from '../sound';
import { T } from '../../game/i18n';

export type BattleOutcome = 'won' | 'lost' | 'fled';

export function BattleView({ enemyId, onFinish, intro }: { enemyId: string; onFinish: (o: BattleOutcome) => void; intro?: string }) {
  const { teacher, update, settings } = useGame();
  const save = useSave();
  const enemy = ENEMY_MAP[enemyId];
  const land = LAND_MAP[enemy.land];
  const [b, setB] = useState<BattleState>(() => createBattle(save, enemyId, teacher));
  const [activeTask, setActiveTask] = useState<{ task: Task; skill: string } | null>(null);
  const [rewards, setRewards] = useState<{ xp: number; crystals: number } | null>(null);
  const [shake, setShake] = useState<'enemy' | 'player' | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [b.log.length]);

  const pick = (skillId: string) => {
    const nb = chooseSkill(b, skillId, teacher);
    if (nb.task) { setB(nb); setActiveTask({ task: nb.task, skill: skillId }); sfx('magic'); }
  };

  const onAnswer = (ok: boolean, hints: number, mistake?: Parameters<typeof recordAnswer>[4]) => {
    const { state, damage, taken } = resolveTurn(b, ok, hints);
    setB(state);
    if (damage > 0) { sfx('hit'); setShake('enemy'); }
    if (taken > 0) { setTimeout(() => { sfx('hurt'); setShake('player'); }, damage ? 350 : 0); }
    setTimeout(() => setShake(null), 900);
    let fb = { xp: 0, crystals: 0 };
    update((d, ev) => {
      fb = recordAnswer(d, activeTask!.task, ok, hints, mistake, ev);
      if (state.phase === 'won') {
        const rw = battleRewards(enemyId);
        d.defeated[enemyId] = (d.defeated[enemyId] ?? 0) + 1;
        d.stats.battlesWon++;
        d.daily.battles++;
        d.crystals += rw.crystals;
        addXp(d, rw.xp, ev);
        log(d, T(`Pokonano: ${enemy.name}`, `Defeated: ${enemy.name}`));
        setRewards(rw);
        checkAchievements(d, teacher, ev, { noHintBoss: !!enemy.boss && state.hintsTotal === 0 });
      } else if (state.phase === 'lost') {
        d.stats.battlesLost++;
      } else checkAchievements(d, teacher, ev);
    });
    const extra = ok ? (damage ? T(`⚔️ Zadajesz ${damage} obrażeń!`, `⚔️ You deal ${damage} damage!`) : T('🧘 Odzyskujesz siły.', '🧘 You regain your strength.')) : T(`💥 Otrzymujesz ${taken} obrażeń. Spróbuj kolejnego ataku!`, `💥 You take ${taken} damage. Try another attack!`);
    return { ...fb, extra };
  };

  const onContinue = () => {
    setActiveTask(null);
    if (b.phase === 'won') sfx('victory');
    if (b.phase === 'lost') sfx('defeat');
  };

  const useItem = (id: string) => {
    if ((save.inventory[id] ?? 0) <= 0) return;
    const nb = useBattleItem(b, id);
    if (!nb) return;
    setB(nb);
    sfx('magic');
    update((d) => { d.inventory[id] = (d.inventory[id] ?? 0) - 1; if (d.inventory[id] <= 0) delete d.inventory[id]; });
  };

  const retry = () => { setB(createBattle(save, enemyId, teacher)); setRewards(null); setActiveTask(null); };
  const fx = b.fx;

  return (
    <div className="battle">
      <div className={`arena ${enemy.boss ? 'boss-arena' : ''}`} style={{ background: `linear-gradient(180deg, ${land.theme.sky[0]}, ${land.theme.sky[1]} 60%, ${land.theme.ground} 60%, ${land.theme.dark})` }}>
        <div className={`combatant player ${shake === 'player' && !settings.reduceMotion ? 'shake' : ''}`}>
          <div className="combatant-bars">
            <strong>{T("Ty · poz. ", "You · lvl ")}{save.level}</strong>
            <Bar value={b.playerHp} max={b.playerMax} kind="hp" label="HP" />
            <Bar value={b.playerMp} max={b.playerMpMax} kind="mp" label="MP" />
            {b.shield && <span className="tag">{T("🛡️ Tarcza", "🛡️ Shield")}</span>}
          </div>
          <Avatar look={save.appearance} size={130} casting={!!activeTask} />
          {fx.filter((f) => f.kind === 'hurt' || f.kind === 'special').map((f) => <span key={f.id} className="dmg dmg-player">−{f.amount}</span>)}
          {fx.filter((f) => f.kind === 'heal').map((f) => <span key={f.id} className="dmg dmg-heal">+{f.amount}</span>)}
          {fx.filter((f) => f.kind === 'block').map((f) => <span key={f.id} className="dmg dmg-heal">{T("BLOK", "BLOCK")}</span>)}
        </div>
        <div className="vs" aria-hidden>VS</div>
        <div className={`combatant enemy ${shake === 'enemy' && !settings.reduceMotion ? 'shake' : ''} ${b.phase === 'won' ? 'defeated' : ''}`}>
          <div className="combatant-bars">
            <strong>{enemy.name}{T(" · poz. ", " · lvl ")}{enemy.level}{enemy.boss && ' 👑'}</strong>
            <Bar value={b.enemyHp} max={b.enemyMax} kind="enemy" label="HP" />
            <div className="charge" aria-label={T(`Ładowanie ataku specjalnego ${b.charge} z ${CHARGE_TURNS}`, `Special attack charge ${b.charge} of ${CHARGE_TURNS}`)}>
              <span className="small">⚡ {enemy.special}:</span>
              {Array.from({ length: CHARGE_TURNS }, (_, i) => <span key={i} className={`pip ${i < b.charge ? 'on' : ''} ${b.charge === CHARGE_TURNS - 1 ? 'danger' : ''}`} />)}
            </div>
          </div>
          <Monster enemy={enemy} size={enemy.boss ? 180 : 150} className={b.charge === CHARGE_TURNS - 1 ? 'charging' : ''} />
          {fx.filter((f) => f.kind === 'hit' || f.kind === 'crit').map((f) => <span key={f.id} className={`dmg dmg-enemy ${f.kind === 'crit' ? 'crit' : ''}`}>−{f.amount}</span>)}
        </div>
      </div>

      <div className="battle-bottom">
        <div className="battle-main">
          {activeTask ? (
            <TaskCard task={activeTask.task} onAnswer={onAnswer} onContinue={onContinue} freeHints={b.freeHintsLeft} continueLabel={b.phase === 'won' ? T('Zwycięstwo!', 'Victory!') : b.phase === 'lost' ? T('Dalej', 'Next') : T('Następna tura', 'Next turn')}
              header={<div className="row between"><strong>{SKILLS.find((s) => s.id === activeTask.skill)?.icon} {SKILLS.find((s) => s.id === activeTask.skill)?.name}</strong>
                {b.phase === 'task' && <Btn size="sm" variant="ghost" onClick={() => { setB(cancelSkill(b)); setActiveTask(null); }}>{T("↩ Zmień atak", "↩ Change attack")}</Btn>}</div>} />
          ) : b.phase === 'won' ? (
            <div className="battle-end win">
              <h2>{T("🏆 Zwycięstwo!", "🏆 Victory!")}</h2>
              <p>{enemy.name}{T(" został pokonany. Poprawne odpowiedzi: ", " has been defeated. Correct answers: ")}{b.correct}{T(", błędy: ", ", mistakes: ")}{b.mistakes}.</p>
              {rewards && <p className="earned">{T("Nagroda: ", "Reward: ")}<strong>+{rewards.xp} XP</strong> · <strong>+{rewards.crystals} 💎</strong></p>}
              <Btn size="lg" variant="gold" onClick={() => onFinish('won')} autoFocus>{T("Dalej →", "Next →")}</Btn>
            </div>
          ) : b.phase === 'lost' ? (
            <div className="battle-end lose">
              <h2>{T("💫 Porażka", "💫 Defeat")}</h2>
              <p>{T("Tym razem ", "This time ")}{enemy.name}{T(" okazał się silniejszy. Przejrzyj rozwiązania i spróbuj ponownie – każdy błąd to lekcja!", " was stronger. Review the solutions and try again – every mistake is a lesson!")}</p>
              <div className="row gap center"><Btn size="lg" onClick={retry} autoFocus>{T("🔄 Spróbuj ponownie", "🔄 Try again")}</Btn><Btn variant="ghost" onClick={() => onFinish('lost')}>{T("Wycofaj się", "Retreat")}</Btn></div>
            </div>
          ) : (
            <div className="skills-panel">
              {intro && b.turn === 1 && <p className="intro">{intro}</p>}
              <h3>{T("Wybierz zaklęcie ", "Choose a spell ")}<span className="muted small">(tura {b.turn})</span></h3>
              <div className="skills">
                {SKILLS.map((s) => {
                  const locked = save.level < s.minLevel;
                  const noMp = b.playerMp < s.mp;
                  return (
                    <button key={s.id} className={`skill ${locked ? 'locked' : ''}`} disabled={locked || noMp} onClick={() => pick(s.id)} title={s.desc}>
                      <span className="skill-icon" aria-hidden>{locked ? '🔒' : s.icon}</span>
                      <span className="skill-name">{s.name}</span>
                      <span className="skill-cost">{locked ? T(`od poz. ${s.minLevel}`, `from lvl ${s.minLevel}`) : s.mp ? `${s.mp} MP` : 'darmowe'}</span>
                      <span className="skill-desc">{s.desc}</span>
                    </button>
                  );
                })}
              </div>
              <div className="battle-items">
                {(['potion_hp', 'potion_mp', 'crystal_shield'] as const).map((id) => (
                  <Btn key={id} size="sm" variant="secondary" disabled={(save.inventory[id] ?? 0) <= 0} onClick={() => useItem(id)}>{ITEM_MAP[id].icon} {ITEM_MAP[id].name} ×{save.inventory[id] ?? 0}</Btn>
                ))}
                <Btn size="sm" variant="ghost" onClick={() => onFinish('fled')}>{T("🏃 Wycofaj się", "🏃 Retreat")}</Btn>
              </div>
            </div>
          )}
        </div>
        <div className="battle-log" ref={logRef} aria-live="polite">
          {b.log.map((l, i) => <p key={i} className={`log-${l.kind}`}>{l.text}</p>)}
        </div>
      </div>
    </div>
  );
}
