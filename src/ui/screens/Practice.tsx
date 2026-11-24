import { useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Btn, Panel, ScreenHeader } from '../components/common';
import { TaskCard } from '../tasks/TaskCard';
import { categoriesFor, createTask } from '../../game/math/engine';
import { checkAchievements, recordAnswer } from '../../game/systems/progression';
import { BRANCH_NAMES, DIFFICULTY_NAMES, EDU_LEVELS, type Branch, type Difficulty, type Task } from '../../game/types';
import { T } from '../../game/i18n';

export function PracticeScreen({ initial }: { initial?: string }) {
  const { update, teacher } = useGame();
  const save = useSave();
  const cats = categoriesFor(save.eduLevel).filter((c) => !teacher.disabledCategories.includes(c.id));
  const [cat, setCat] = useState<string | null>(initial ?? null);
  const [diff, setDiff] = useState<Difficulty>(1);
  const [task, setTask] = useState<Task | null>(null);
  const [session, setSession] = useState({ ok: 0, total: 0 });
  const start = (id: string, d = diff) => { setCat(id); setTask(createTask(id, d)); };
  const byBranch = cats.reduce<Record<string, typeof cats>>((acc, c) => { (acc[c.branch] ??= []).push(c); return acc; }, {});

  if (cat && task) {
    const c = cats.find((x) => x.id === cat);
    return (
      <div className="screen narrow">
        <ScreenHeader title={c?.name ?? T('Trening', 'Practice')} icon="📚" subtitle={T(`Sesja: ${session.ok}/${session.total} poprawnych · ${DIFFICULTY_NAMES[diff]}`, `Session: ${session.ok}/${session.total} correct · ${DIFFICULTY_NAMES[diff]}`)}>
          <Btn variant="ghost" size="sm" onClick={() => { setTask(null); setCat(null); }}>{T("← Działy", "← Topics")}</Btn>
        </ScreenHeader>
        <div className="row gap center wrap diff-switch">{([1, 2, 3] as Difficulty[]).map((d) => <Btn key={d} size="sm" variant={d === diff ? 'primary' : 'ghost'} onClick={() => { setDiff(d); setTask(createTask(cat, d)); }}>{DIFFICULTY_NAMES[d]}</Btn>)}</div>
        <TaskCard key={task.id} task={task}
          onAnswer={(ok, hints, mistake) => {
            let res = { xp: 0, crystals: 0 };
            update((d, ev) => { res = recordAnswer(d, task, ok, hints, mistake, ev); checkAchievements(d, teacher, ev); });
            setSession((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
            return res;
          }}
          onContinue={() => setTask(createTask(cat, diff))} continueLabel={T("Następne zadanie", "Next task")} />
      </div>
    );
  }
  return (
    <div className="screen">
      <ScreenHeader title={T("Biblioteka zadań", "Task library")} icon="📚" back={{ id: 'hub' }} subtitle={T(`Trening dla poziomu: ${EDU_LEVELS[save.eduLevel].name}. Zadania są generowane losowo – nigdy się nie skończą!`, `Practice for level: ${EDU_LEVELS[save.eduLevel].name}. Tasks are generated randomly – they never run out!`)} />
      <div className="row gap center wrap diff-switch"><span>{T("Trudność:", "Difficulty:")}</span>{([1, 2, 3] as Difficulty[]).map((d) => <Btn key={d} size="sm" variant={d === diff ? 'primary' : 'ghost'} onClick={() => setDiff(d)}>{DIFFICULTY_NAMES[d]}</Btn>)}</div>
      <div className="branch-grid">
        {Object.entries(byBranch).map(([br, list]) => (
          <Panel key={br} title={BRANCH_NAMES[br as Branch]}>
            <div className="cat-list">
              {list.map((c) => {
                const st = save.stats.byCategory[c.id];
                return <button key={c.id} className="cat-btn" onClick={() => start(c.id)}><span>{c.name}</span>{st && <span className="small muted">{st.ok}/{st.ok + st.bad} ✔</span>}</button>;
              })}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
