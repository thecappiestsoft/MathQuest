import { useEffect, useMemo, useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Btn, Panel, ScreenHeader } from '../components/common';
import { BattleView } from '../components/BattleView';
import { TaskCard } from '../tasks/TaskCard';
import { MISSION_MAP } from '../../game/data/missions';
import { LAND_MAP } from '../../game/data/lands';
import { ITEM_MAP } from '../../game/data/items';
import { completeMission, lockReason, missionStatus, puzzlePool } from '../../game/systems/missions';
import { checkAchievements, effectiveDifficulty, recordAnswer } from '../../game/systems/progression';
import { createTask, pickCategory } from '../../game/math/engine';
import type { Difficulty, MissionStage, Task } from '../../game/types';
import { T } from '../../game/i18n';

const NPC_ICONS: Record<string, string> = { 'Strażniczka Abaka': '🧝‍♀️', 'Abaca the Guardian': '🧝‍♀️', 'Rektor Akademii': '🧙‍♂️', 'Rector of the Academy': '🧙‍♂️', 'Mistrz Losowości': '🎭', 'Master of Randomness': '🎭', 'Entropion': '🌑' };
function npcIcon(name: string) { return NPC_ICONS[name] ?? (/Władca|Król|Arcymag|Pożeracz|Mistrz|Lord|King|Archmage|Devourer|Master/.test(name) ? '👹' : '🧑‍🏫'); }

export function MissionScreen({ missionId }: { missionId: string }) {
  const { go, teacher, update } = useGame();
  const save = useSave();
  const mission = MISSION_MAP[missionId];
  const status = missionStatus(save, mission, teacher);
  const replay = status === 'done';
  const [replayStage, setReplayStage] = useState(0);
  const [finished, setFinished] = useState<null | { xp: number; crystals: number; items: string[]; flawless: boolean; replay: boolean }>(null);
  const stageIdx = replay ? replayStage : (save.missionProgress[missionId] ?? 0);
  const backTo = mission.land ? { id: 'land' as const, land: mission.land } : { id: 'hub' as const };

  useEffect(() => {
    if (status === 'available' || status === 'active') {
      update((d) => {
        if (d.activeMission !== missionId) d.activeMission = missionId;
        if (!(missionId in d.missionProgress)) { d.missionProgress[missionId] = 0; d.missionFlawless[missionId] = true; }
      });
    }
  }, [missionId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'locked' && !finished) {
    return <div className="screen narrow"><ScreenHeader title={mission.title} back={backTo} /><Panel><p>{T("🔒 Misja jest zablokowana. ", "🔒 This mission is locked. ")}{lockReason(save, mission, teacher)}</p></Panel></div>;
  }

  const advance = () => {
    const next = stageIdx + 1;
    if (replay) {
      if (next >= mission.stages.length) setFinished({ xp: 0, crystals: 0, items: [], flawless: false, replay: true });
      else setReplayStage(next);
      return;
    }
    if (next >= mission.stages.length) {
      const flawless = save.missionFlawless[missionId] !== false;
      update((d, ev) => { completeMission(d, mission, teacher, flawless, ev); });
      setFinished({ xp: mission.reward.xp, crystals: mission.reward.crystals, items: mission.reward.items ?? [], flawless, replay: false });
    } else {
      update((d) => { d.missionProgress[missionId] = next; });
    }
  };
  const markMistake = () => { if (!replay) update((d) => { d.missionFlawless[missionId] = false; }); };

  if (finished) {
    const isFinal = missionId === 'final_entropion' && !finished.replay;
    return (
      <div className="screen narrow">
        <Panel className="mission-complete">
          <div className="big-icon" aria-hidden>{isFinal ? '🌈' : '🏅'}</div>
          <h1>{T("Misja ukończona!", "Mission complete!")}</h1>
          <h2>{mission.title}</h2>
          {finished.replay ? <p>{T("To była powtórka – nagrody zostały już przyznane wcześniej, ale wiedza zostaje na zawsze!", "That was a replay – the rewards were already given earlier, but the knowledge stays forever!")}</p> : (
            <>
              <p className="earned">+{finished.xp} XP · +{finished.crystals} 💎</p>
              {finished.items.length > 0 && <div className="reward-items">{finished.items.map((i, k) => <span key={i + k} className="reward-item">{ITEM_MAP[i]?.icon} {ITEM_MAP[i]?.name}</span>)}</div>}
              {finished.flawless && <p className="tag">{T("💯 Misja bez błędów!", "💯 Flawless mission!")}</p>}
              {mission.id.endsWith('_boss') && mission.land && <p>{T("💠 Zdobyto: ", "💠 Obtained: ")}<strong>{LAND_MAP[mission.land].shardName}</strong></p>}
            </>
          )}
          <div className="row gap center">
            {isFinal ? <Btn size="lg" variant="gold" onClick={() => go({ id: 'ending' })}>{T("Zakończenie ✨", "Ending ✨")}</Btn> : <>
              <Btn variant="secondary" onClick={() => go({ id: 'map' })}>{T("🗺️ Mapa świata", "🗺️ World map")}</Btn>
              <Btn size="lg" onClick={() => go(backTo)}>{T("Dalej →", "Next →")}</Btn></>}
          </div>
        </Panel>
      </div>
    );
  }

  const stage = mission.stages[stageIdx];
  return (
    <div className="screen">
      <ScreenHeader title={mission.title} icon={mission.kind === 'special' ? '✨' : mission.id.endsWith('_boss') ? '👑' : '⭐'} back={backTo}
        subtitle={T(`${mission.land ? LAND_MAP[mission.land].name : 'Misja specjalna'} · etap ${stageIdx + 1} z ${mission.stages.length}${replay ? ' · powtórka' : ''}`, `${mission.land ? LAND_MAP[mission.land].name : T('Misja specjalna', 'Special mission')} · stage ${stageIdx + 1} of ${mission.stages.length}${replay ? T(' · powtórka', ' · replay') : ''}`)}>
        <div className="stage-dots" aria-hidden>{mission.stages.map((s, i) => <span key={i} className={`${i < stageIdx ? 'done' : ''} ${i === stageIdx ? 'now' : ''}`} title={s.type}>{s.type === 'battle' ? '⚔' : s.type === 'puzzle' ? '✎' : s.type === 'explore' ? '🔍' : '💬'}</span>)}</div>
      </ScreenHeader>
      {stageIdx === 0 && <Panel className="mission-brief"><p><strong>📜 {mission.desc}</strong></p><p className="small"><strong>{T("Cel:", "Goal:")}</strong> {mission.goal}</p></Panel>}
      <StageView key={`${missionId}-${stageIdx}`} stage={stage} missionId={missionId} onDone={advance} onMistake={markMistake} onLeave={() => go(backTo)} />
    </div>
  );
}

function StageView({ stage, missionId, onDone, onMistake, onLeave }: { stage: MissionStage; missionId: string; onDone: () => void; onMistake: () => void; onLeave: () => void }) {
  switch (stage.type) {
    case 'story':
      return (
        <Panel className="story">
          <div className="npc"><span className="npc-icon" aria-hidden>{npcIcon(stage.speaker)}</span><strong>{stage.speaker}</strong></div>
          <p className="story-text">„{stage.text}”</p>
          <div className="row end"><Btn size="lg" onClick={onDone} autoFocus>{T("Dalej →", "Next →")}</Btn></div>
        </Panel>
      );
    case 'battle':
      return <BattleView enemyId={stage.enemy} intro={stage.text} onFinish={(o) => (o === 'won' ? onDone() : onLeave())} />;
    case 'puzzle':
      return <PuzzleStage stage={stage} missionId={missionId} onDone={onDone} onMistake={onMistake} />;
    case 'explore':
      return <ExploreStage stage={stage} missionId={missionId} onDone={onDone} onMistake={onMistake} />;
  }
}

function useStageTask(missionId: string, topicIdx?: number[], difficulty?: Difficulty) {
  const { teacher } = useGame();
  const save = useSave();
  const mission = MISSION_MAP[missionId];
  const pool = useMemo(() => puzzlePool(save, mission, topicIdx, teacher), [missionId]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = difficulty ?? (mission.land ? LAND_MAP[mission.land].difficulty : 2);
  return () => createTask(pickCategory(pool, teacher.disabledCategories), effectiveDifficulty(base, teacher));
}

function PuzzleStage({ stage, missionId, onDone, onMistake }: { stage: Extract<MissionStage, { type: 'puzzle' }>; missionId: string; onDone: () => void; onMistake: () => void }) {
  const { update, teacher } = useGame();
  const gen = useStageTask(missionId, stage.topicIdx, stage.difficulty);
  const [task, setTask] = useState<Task>(gen);
  const [solved, setSolved] = useState(0);
  const [last, setLast] = useState<boolean | null>(null);
  return (
    <div>
      <Panel className="puzzle-head">
        <h2>✎ {stage.title}</h2>
        <p>{stage.text}</p>
        <div className="progress-dots" aria-label={T(`Rozwiązano ${solved} z ${stage.count}`, `Solved ${solved} of ${stage.count}`)}>{Array.from({ length: stage.count }, (_, i) => <span key={i} className={i < solved ? 'on' : ''}>{i < solved ? '✦' : '✧'}</span>)} <span className="small">{solved}/{stage.count}{T(" poprawnych", " correct")}</span></div>
      </Panel>
      <TaskCard key={task.id} task={task}
        onAnswer={(ok, hints, mistake) => {
          let res = { xp: 0, crystals: 0 };
          update((d, ev) => { res = recordAnswer(d, task, ok, hints, mistake, ev); checkAchievements(d, teacher, ev); });
          if (ok) setSolved((s) => s + 1); else onMistake();
          setLast(ok);
          return { ...res, extra: ok ? undefined : T('Do zaliczenia etapu liczą się tylko poprawne odpowiedzi – otrzymasz nowe zadanie.', 'Only correct answers count towards this stage – you will get a new task.') };
        }}
        onContinue={() => { if (last && solved >= stage.count) onDone(); else setTask(gen()); }}
        continueLabel={last && solved >= stage.count ? T('Etap ukończony →', 'Stage complete →') : T('Następne zadanie', 'Next task')} />
    </div>
  );
}

function ExploreStage({ stage, missionId, onDone, onMistake }: { stage: Extract<MissionStage, { type: 'explore' }>; missionId: string; onDone: () => void; onMistake: () => void }) {
  const { update, teacher } = useGame();
  const gen = useStageTask(missionId);
  const [choice, setChoice] = useState<number | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [found, setFound] = useState(false);
  const [lastOk, setLastOk] = useState(false);
  return (
    <div>
      <Panel className="explore-stage">
        <h2>🔍 {stage.title}</h2>
        <p>{stage.text}</p>
        {choice === null ? (
          <div className="explore-choices">{stage.choices.map((c, i) => <Btn key={i} variant="secondary" size="lg" onClick={() => { setChoice(i); setTask(gen()); }}>{c.label}</Btn>)}</div>
        ) : (
          <p className="outcome">➜ {stage.choices[choice].outcome}{T(" Ukryty przedmiot zabezpiecza magiczna pieczęć – rozwiąż zadanie, aby ją złamać.", " The hidden item is protected by a magic seal – solve the task to break it.")}</p>
        )}
      </Panel>
      {task && !found && (
        <TaskCard key={task.id} task={task}
          onAnswer={(ok, hints, mistake) => {
            let res = { xp: 0, crystals: 0 };
            update((d, ev) => { res = recordAnswer(d, task, ok, hints, mistake, ev); checkAchievements(d, teacher, ev); });
            if (!ok) onMistake();
            setLastOk(ok);
            return { ...res, extra: ok ? T(`Pieczęć pęka! Znajdujesz: ${stage.find}.`, `The seal breaks! You find: ${stage.find}.`) : T('Pieczęć wytrzymała. Spróbuj z kolejną runą.', 'The seal held. Try the next rune.') };
          }}
          onContinue={() => { if (lastOk) setFound(true); else setTask(gen()); }}
          continueLabel={lastOk ? T('Zabierz przedmiot', 'Take the item') : T('Kolejna runa', 'Next rune')} />
      )}
      {found && (
        <Panel className="found">
          <div className="big-icon" aria-hidden>✨</div>
          <h3>{T("Znaleziono: ", "Found: ")}{stage.find}</h3>
          <Btn size="lg" onClick={onDone} autoFocus>{T("Dalej →", "Next →")}</Btn>
        </Panel>
      )}
    </div>
  );
}
