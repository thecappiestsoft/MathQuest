import { useGame, useSave } from '../GameContext';
import { Avatar } from '../art/Avatar';
import { Btn, Panel } from '../components/common';
import { fmtTime } from './Stats';
import { T } from '../../game/i18n';

export function EndingScreen() {
  const { go } = useGame();
  const save = useSave();
  const s = save.stats;
  return (
    <div className="screen narrow ending">
      <Panel>
        <div className="ending-sky" aria-hidden>{'✦ ✧ ✦ ✧ ✦'}</div>
        <Avatar look={save.appearance} size={180} casting />
        <h1>{T("Równowaga przywrócona!", "Balance restored!")}</h1>
        <p>{T("Sześć fragmentów Mocy Liczb połączyło się w jedno. Entropion rozpłynął się jak błąd poprawiony w ostatniej chwili. Krainy znów są bezpieczne, a Akademia Matemagii ogłasza cię ", "The six fragments of the Power of Numbers have joined into one. Entropion vanished like a mistake corrected at the last moment. The realms are safe again, and the Academy of Mathemagic proclaims you a ")}<strong>{T("Mistrzem Matemagii", "Master of Mathemagic")}</strong>.</p>
        <p>{T("Bilans przygody: ", "Adventure summary: ")}<strong>{s.correct}</strong>{T(" poprawnie rozwiązanych zadań, ", " tasks solved correctly, ")}<strong>{s.battlesWon}</strong>{T(" wygranych walk i ", " battles won and ")}<strong>{fmtTime(s.playSeconds)}</strong>{T(" w świecie liczb.", " in the world of numbers.")}</p>
        <p className="muted">{T("Ale nauka nigdy się nie kończy – misje dzienne, Biblioteka zadań i osiągnięcia wciąż na ciebie czekają.", "But learning never ends – daily missions, the Task library and achievements are still waiting for you.")}</p>
        <Btn size="lg" variant="gold" onClick={() => go({ id: 'hub' })}>{T("Wróć do Akademii", "Back to the Academy")}</Btn>
      </Panel>
    </div>
  );
}
