import { useSave } from '../GameContext';
import { Empty, Panel, ScreenHeader } from '../components/common';
import { CATEGORY_MAP } from '../../game/math/engine';
import { ENEMY_MAP } from '../../game/data/enemies';
import { BRANCH_NAMES, MISTAKE_NAMES, type Branch, type MistakeType } from '../../game/types';
import { T, locale } from '../../game/i18n';

export function fmtTime(sec: number) { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; }

export function StatsScreen() {
  const save = useSave();
  const s = save.stats;
  const total = s.correct + s.wrong;
  const acc = total ? Math.round((s.correct / total) * 100) : 0;
  // historia z ostatnich 7 dni
  const days: { label: string; ok: number; bad: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const start = d.getTime(), end = start + 86400000;
    const recs = save.history.filter((h) => h.t >= start && h.t < end);
    days.push({ label: d.toLocaleDateString(locale(), { weekday: 'short' }), ok: recs.filter((r) => r.ok).length, bad: recs.filter((r) => !r.ok).length });
  }
  const maxDay = Math.max(1, ...days.map((d) => d.ok + d.bad));
  const byBranch: Record<string, { ok: number; bad: number }> = {};
  for (const [cat, st] of Object.entries(s.byCategory)) {
    const br = CATEGORY_MAP[cat]?.branch ?? 'arytmetyka';
    byBranch[br] ??= { ok: 0, bad: 0 };
    byBranch[br].ok += st.ok; byBranch[br].bad += st.bad;
  }
  const cats = Object.entries(s.byCategory).sort((a, b) => (b[1].ok + b[1].bad) - (a[1].ok + a[1].bad));
  const mistakes = (Object.entries(s.mistakes) as [MistakeType, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const weakest = cats.filter(([, c]) => c.ok + c.bad >= 3).sort((a, b) => a[1].ok / (a[1].ok + a[1].bad) - b[1].ok / (b[1].ok + b[1].bad))[0];
  if (total === 0) return <div className="screen"><ScreenHeader title={T("Statystyki postępów", "Progress statistics")} icon="📊" back={{ id: 'hub' }} /><Empty icon="📊" text={T("Nie masz jeszcze żadnych wyników. Rozwiąż pierwsze zadanie, a tutaj pojawią się twoje statystyki!", "You don't have any results yet. Solve your first task and your statistics will appear here!")} /></div>;
  return (
    <div className="screen">
      <ScreenHeader title={T("Statystyki postępów", "Progress statistics")} icon="📊" back={{ id: 'hub' }} />
      <div className="kpis">
        <div className="kpi"><span>{T("Zadania", "Tasks")}</span><strong>{total}</strong></div>
        <div className="kpi"><span>{T("Poprawność", "Accuracy")}</span><strong>{acc}%</strong></div>
        <div className="kpi"><span>{T("Najdłuższa seria", "Longest streak")}</span><strong>{s.bestStreak}</strong></div>
        <div className="kpi"><span>{T("Wygrane walki", "Battles won")}</span><strong>{s.battlesWon}</strong></div>
        <div className="kpi"><span>{T("Podpowiedzi", "Hints")}</span><strong>{s.hintsUsed}</strong></div>
        <div className="kpi"><span>{T("Czas gry", "Playing time")}</span><strong>{fmtTime(s.playSeconds)}</strong></div>
      </div>
      <div className="grid-2">
        <Panel title={T("Ostatnie 7 dni", "Last 7 days")} icon="📅">
          <div className="day-chart" role="img" aria-label={T("Liczba zadań w ostatnich 7 dniach", "Number of tasks in the last 7 days")}>
            {days.map((d, i) => (
              <div key={i} className="day-col">
                <div className="day-bar"><div className="seg ok" style={{ height: `${(d.ok / maxDay) * 100}%` }} title={T(`${d.ok} poprawnych`, `${d.ok} correct`)} /><div className="seg bad" style={{ height: `${(d.bad / maxDay) * 100}%` }} title={T(`${d.bad} błędnych`, `${d.bad} wrong`)} /></div>
                <span className="small">{d.label}</span><span className="small muted">{d.ok + d.bad}</span>
              </div>
            ))}
          </div>
          <p className="small"><span className="legend ok" />{T(" poprawne ", " correct ")}<span className="legend bad" />{T(" błędne", " wrong")}</p>
        </Panel>
        <Panel title={T("Działy matematyki", "Branches of mathematics")} icon="📚">
          {Object.entries(byBranch).map(([br, v]) => {
            const t = v.ok + v.bad;
            return <div key={br} className="hbar"><span className="hbar-label">{BRANCH_NAMES[br as Branch]}</span><div className="hbar-track"><div style={{ width: `${(v.ok / t) * 100}%` }} /></div><span className="small">{v.ok}/{t}</span></div>;
          })}
        </Panel>
        <Panel title={T("Kategorie zadań", "Task categories")} icon="🧮">
          <table className="data-table"><thead><tr><th>{T("Kategoria", "Category")}</th><th>✔</th><th>✘</th><th>%</th></tr></thead><tbody>
            {cats.map(([c, v]) => <tr key={c}><td>{CATEGORY_MAP[c]?.name ?? c}</td><td>{v.ok}</td><td>{v.bad}</td><td>{Math.round((v.ok / Math.max(1, v.ok + v.bad)) * 100)}%</td></tr>)}
          </tbody></table>
          {weakest && <p className="small">{T("💡 Warto poćwiczyć: ", "💡 Worth practising: ")}<strong>{CATEGORY_MAP[weakest[0]]?.name}</strong>{T(" (Biblioteka zadań).", " (Task library).")}</p>}
        </Panel>
        <Panel title={T("Rodzaje błędów", "Types of mistakes")} icon="🔎">
          {mistakes.length === 0 ? <p className="muted">{T("Brak błędów – świetnie!", "No mistakes – great!")}</p> : mistakes.map(([k, n]) => <div key={k} className="hbar"><span className="hbar-label">{MISTAKE_NAMES[k]}</span><div className="hbar-track bad"><div style={{ width: `${(n / Math.max(1, s.wrong)) * 100}%` }} /></div><span className="small">{n}</span></div>)}
          <h4>{T("Pokonani przeciwnicy", "Defeated enemies")}</h4>
          <p className="small">{Object.entries(save.defeated).map(([id, n]) => `${ENEMY_MAP[id]?.name} ×${n}`).join(', ') || '—'}</p>
        </Panel>
      </div>
    </div>
  );
}
