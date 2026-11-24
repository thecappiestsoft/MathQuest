import { useEffect, useState } from 'react';
import type { MistakeType, Task } from '../../game/types';
import { DIFFICULTY_NAMES } from '../../game/types';
import { answerText, checkAnswer } from '../../game/math/check';
import { CATEGORY_MAP } from '../../game/math/engine';
import { TaskVisualView } from '../art/TaskVisual';
import { Btn } from '../components/common';
import { sfx } from '../sound';
import { ChoiceInput, ErrorInput, FillInput, initialUserValue, MatchInput, NumberInput, OrderInput, PointInput, SortInput, toUserAnswer } from './inputs';
import { T } from '../../game/i18n';

export interface AnswerFeedback { xp?: number; crystals?: number; extra?: string }

const HINT_LABELS = [T('Wskazówka', 'Hint'), T('Podpowiedź', 'Clue'), T('Pełne rozwiązanie', 'Full solution')];
const HINT_COST = [T('−25% punktów', '−25% points'), T('−50% punktów', '−50% points'), T('−75% punktów', '−75% points')];

export function TaskCard({ task, onAnswer, onContinue, continueLabel = T('Dalej', 'Next'), freeHints = 0, header, compact }: {
  task: Task;
  onAnswer: (ok: boolean, hints: number, mistake?: MistakeType) => AnswerFeedback | void;
  onContinue: () => void;
  continueLabel?: string;
  freeHints?: number;
  header?: React.ReactNode;
  compact?: boolean;
}) {
  const [value, setValue] = useState<unknown>(() => initialUserValue(task.answer));
  const [hints, setHints] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ ok: boolean; fb: AnswerFeedback } | null>(null);

  useEffect(() => { setValue(initialUserValue(task.answer)); setHints(0); setError(null); setResult(null); }, [task.id]);

  const locked = !!result;
  // podgląd bieżącego zadania wyłącznie w trybie deweloperskim (testy automatyczne)
  if (import.meta.env.DEV) (window as unknown as { __mqTask?: Task }).__mqTask = task;
  const submit = () => {
    if (locked) return;
    if (task.answer.kind === 'point' && !value) { setError(T('Kliknij punkt na wykresie.', 'Click a point on the graph.')); return; }
    const r = checkAnswer(task, toUserAnswer(task.answer, value));
    if (r.invalid) { setError(r.invalid); return; }
    setError(null);
    sfx(r.ok ? 'correct' : 'wrong');
    const fb = onAnswer(r.ok, hints, r.mistake) || {};
    setResult({ ok: r.ok, fb });
  };

  const a = task.answer;
  const common = { locked, onSubmit: submit };
  let input: React.ReactNode = null;
  switch (a.kind) {
    case 'number': input = <NumberInput a={a} value={value as string} onChange={setValue} {...common} />; break;
    case 'choice': input = <ChoiceInput a={a} value={value as number} onChange={setValue} reveal={locked} {...common} />; break;
    case 'error': input = <ErrorInput a={a} value={value as number} onChange={setValue} reveal={locked} {...common} />; break;
    case 'order': input = <OrderInput a={a} value={value as number[]} onChange={setValue} reveal={locked} {...common} />; break;
    case 'match': input = <MatchInput a={a} value={value as number[]} onChange={setValue} reveal={locked} {...common} />; break;
    case 'fill': input = <FillInput a={a} value={value as string[]} onChange={setValue} {...common} />; break;
    case 'sort': input = <SortInput a={a} value={value as number[]} onChange={setValue} reveal={locked} {...common} />; break;
    case 'point': input = <PointInput a={a} value={value as { x: number; y: number } | null} onChange={setValue} reveal={locked} {...common} />; break;
  }

  const kindLabel: Record<string, string> = { number: T('Wpisz wynik', 'Type the result'), choice: T('Wybierz odpowiedź', 'Choose the answer'), error: T('Znajdź błąd', 'Find the mistake'), order: T('Ułóż w kolejności', 'Put in order'), match: T('Dopasuj pary', 'Match pairs'), fill: T('Uzupełnij luki', 'Fill in the gaps'), sort: T('Przeciągnij i posortuj', 'Drag and sort'), point: T('Zaznacz punkt', 'Mark the point') };

  return (
    <div className={`task-card ${compact ? 'compact' : ''} ${result ? (result.ok ? 'task-ok' : 'task-bad') : ''}`}>
      {header}
      <div className="task-meta">
        <span className="tag">{CATEGORY_MAP[task.category]?.name}</span>
        <span className={`tag diff-${task.difficulty}`}>{DIFFICULTY_NAMES[task.difficulty]}</span>
        <span className="tag">{kindLabel[a.kind]}</span>
        <span className="tag tag-points">{task.points}{T(" pkt", " pts")}</span>
      </div>
      <div className="task-prompt">{task.prompt.split('\n').map((l, i) => <p key={i} className={i > 0 ? 'task-prompt-math' : ''}>{l}</p>)}</div>
      {task.visual && <div className="task-visual-wrap"><TaskVisualView v={task.visual} /></div>}
      <div className="task-input">{input}</div>
      {error && <p className="form-error" role="alert">⚠️ {error}</p>}

      {!locked && hints > 0 && (
        <div className="hint-box" aria-live="polite">
          <p><strong>{T("💡 Wskazówka:", "💡 Hint:")}</strong> {task.hints[0]}</p>
          {hints >= 2 && <p><strong>{T("🪜 Pierwszy krok:", "🪜 First step:")}</strong> {task.hints[1]}</p>}
          {hints >= 3 && <div><strong>{T("📜 Pełne rozwiązanie:", "📜 Full solution:")}</strong><ol>{task.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></div>}
        </div>
      )}

      {!locked && (
        <div className="task-actions">
          <div className="hint-buttons">
            {hints < 3 && (
              <Btn variant="ghost" size="sm" onClick={() => setHints(hints + 1)} title={hints < freeHints ? T('Darmowa podpowiedź (dzięki księdze)', 'Free hint (thanks to your book)') : HINT_COST[hints]}>
                💡 {HINT_LABELS[hints]} <small>({hints < freeHints ? T('za darmo', 'free') : HINT_COST[hints]})</small>
              </Btn>
            )}
          </div>
          <Btn size="lg" onClick={submit}>{T("Sprawdź ✔", "Check ✔")}</Btn>
        </div>
      )}

      {result && (
        <div className={`feedback ${result.ok ? 'ok' : 'bad'}`} role="status">
          <h3>{result.ok ? T('✅ Poprawnie!', '✅ Correct!') : T('❌ Niestety, to nie jest poprawna odpowiedź', `❌ Sorry, that's not the right answer`)}</h3>
          <p><strong>{T("Prawidłowa odpowiedź:", "Correct answer:")}</strong> <span className="answer-reveal">{answerText(task)}</span></p>
          <div className="solution">
            <strong>{T("Rozwiązanie krok po kroku:", "Step-by-step solution:")}</strong>
            <ol>{task.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          </div>
          <p className="explanation">📘 {task.explanation}</p>
          <p className="earned">
            {result.ok ? <>{T("Zdobyto: ", "Earned: ")}<strong>+{result.fb.xp ?? 0} XP</strong>{result.fb.crystals ? <> · <strong>+{result.fb.crystals} 💎</strong></> : null}{hints > 0 && <>{T(" · użyte podpowiedzi: ", " · hints used: ")}{hints}</>}</> : <>{T("Punkty: 0 – przeanalizuj rozwiązanie i spróbuj w następnym zadaniu!", "Points: 0 – study the solution and try again in the next task!")}</>}
          </p>
          {result.fb.extra && <p className="feedback-extra">{result.fb.extra}</p>}
          <div className="row end"><Btn size="lg" onClick={onContinue} autoFocus>{continueLabel} →</Btn></div>
        </div>
      )}
    </div>
  );
}
