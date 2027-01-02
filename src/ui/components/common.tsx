import { useEffect, useRef, type ReactNode } from 'react';
import { useGame, type Screen } from '../GameContext';
import { sfx } from '../sound';
import { useTheme } from '../theme';
import { xpToNext } from '../../game/systems/progression';
import { getLang, switchLang, T, type Lang } from '../../game/i18n';

export function Btn({ children, onClick, variant = 'primary', disabled, size = 'md', title, type = 'button', className = '', autoFocus }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold'; disabled?: boolean; size?: 'sm' | 'md' | 'lg'; title?: string; type?: 'button' | 'submit'; className?: string; autoFocus?: boolean;
}) {
  return (
    <button type={type} title={title} autoFocus={autoFocus} className={`btn btn-${variant} btn-${size} ${className}`} disabled={disabled}
      onClick={() => { if (!disabled) { sfx('click'); onClick?.(); } }}>
      {children}
    </button>
  );
}

export function Bar({ value, max, kind, label, showText = true }: { value: number; max: number; kind: 'hp' | 'mp' | 'xp' | 'enemy'; label?: string; showText?: boolean }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className={`bar bar-${kind}`} role="meter" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max} aria-label={label ?? kind}>
      <div className="bar-fill" style={{ width: pct + '%' }} />
      {showText && <span className="bar-text">{label ? `${label} ` : ''}{Math.round(value)} / {max}</span>}
    </div>
  );
}

export function Panel({ children, className = '', title, icon }: { children: ReactNode; className?: string; title?: string; icon?: string }) {
  return (
    <section className={`panel ${className}`}>
      {title && <h3 className="panel-title">{icon && <span aria-hidden>{icon} </span>}{title}</h3>}
      {children}
    </section>
  );
}

export function Modal({ children, onClose, title, wide }: { children: ReactNode; onClose?: () => void; title?: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('button, input, select, [tabindex="0"]');
    first?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && onClose) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        {title && <h2 className="modal-title">{title}</h2>}
        {onClose && <button className="modal-x" onClick={onClose} aria-label={T("Zamknij", "Close")}>✕</button>}
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({ title, text, confirmLabel = T('Potwierdź', 'Confirm'), danger, onConfirm, onCancel }: { title: string; text: ReactNode; confirmLabel?: string; danger?: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="modal-text">{text}</div>
      <div className="row gap end">
        <Btn variant="ghost" onClick={onCancel}>{T("Anuluj", "Cancel")}</Btn>
        <Btn variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Btn>
      </div>
    </Modal>
  );
}

export function ScreenHeader({ title, icon, back, subtitle, children }: { title: string; icon?: string; back?: Screen; subtitle?: string; children?: ReactNode }) {
  const { go } = useGame();
  return (
    <header className="screen-header">
      {back && <Btn variant="ghost" size="sm" onClick={() => go(back)}>{T("← Wróć", "← Back")}</Btn>}
      <div className="screen-header-title">
        <h1>{icon && <span aria-hidden className="h-icon">{icon}</span>}{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="screen-header-extra">{children}</div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <span>{T("MathQuest – edukacyjna gra RPG", "MathQuest – an educational RPG")}</span>
      <span className="footer-copy"><a href="https://cappysoft.pl" target="_blank" rel="noopener" style={{ color: 'inherit', textDecoration: 'none' }}>© 2026 CappySoft.pl</a><a className="cs-o" href="https://cappysoft.pl/2026/11/08/mathquest/" target="_blank" rel="noopener"><span lang="pl">O aplikacji na CappySoft.pl</span><span lang="en">About this app on CappySoft.pl</span></a></span>
    </footer>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <button key={t.id} className={`toast toast-${t.kind}`} onClick={() => dismissToast(t.id)}>
          <span className="toast-icon" aria-hidden>{t.icon}</span><span>{t.text}</span>
        </button>
      ))}
    </div>
  );
}

export function LevelUpModal() {
  const { levelUp, closeLevelUp } = useGame();
  if (!levelUp) return null;
  return (
    <Modal onClose={closeLevelUp}>
      <div className="levelup">
        <div className="levelup-burst" aria-hidden>⭐</div>
        <h2>{T("Awans na poziom ", "Level up: level ")}{levelUp.level}!</h2>
        <ul>{levelUp.unlocks.map((u) => <li key={u}>✨ {u}</li>)}</ul>
        <Btn onClick={closeLevelUp} size="lg">{T("Wspaniale!", "Wonderful!")}</Btn>
      </div>
    </Modal>
  );
}

export function XpBar({ xp, level }: { xp: number; level: number }) {
  return <Bar value={xp} max={xpToNext(level)} kind="xp" label="XP" />;
}

export function Crystals({ n }: { n: number }) {
  return <span className="crystals" title={T("Kryształy Wiedzy", "Crystals of Knowledge")}><span aria-hidden>💎</span> {n}</span>;
}

export function Empty({ icon, text, children }: { icon: string; text: string; children?: ReactNode }) {
  return <div className="empty"><div className="empty-icon" aria-hidden>{icon}</div><p>{text}</p>{children}</div>;
}

/** Przełącznik języka PL | EN (zmiana przeładowuje aplikację z zachowaniem profilu i ekranu). */
export function LangSwitch({ compact }: { compact?: boolean }) {
  const { save, screen } = useGame();
  const cur = getLang();
  return (
    <div className={`lang-switch ${compact ? 'compact' : ''}`} role="group" aria-label={T('Język', 'Language')}>
      {(['pl', 'en'] as Lang[]).map((l) => (
        <button key={l} type="button" className={l === cur ? 'on' : ''} aria-pressed={l === cur} lang={l}
          title={l === 'pl' ? 'Polski' : 'English'}
          onClick={() => switchLang(l, { profileId: save?.profileId, screen })}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
      </g>
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a.6.6 0 0 0-.8-.7A9.5 9.5 0 1 0 21.2 15.4a.6.6 0 0 0-.7-.8Z" fill="currentColor" />
      <circle cx="17.5" cy="5" r="1" fill="currentColor" /><circle cx="20" cy="9" r="0.8" fill="currentColor" />
    </svg>
  );
}

/** Przełącznik motywu jasny | ciemny z dwiema ikonami (słońce, księżyc). */
export function ThemeSwitch({ compact }: { compact?: boolean }) {
  const [theme, set] = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" role="switch" aria-checked={dark} className={`theme-switch ${dark ? 'is-dark' : 'is-light'} ${compact ? 'compact' : ''}`}
      aria-label={T('Ciemny motyw', 'Dark theme')} title={dark ? T('Włącz jasny motyw', 'Switch to light theme') : T('Włącz ciemny motyw', 'Switch to dark theme')}
      onClick={() => { sfx('click'); set(dark ? 'light' : 'dark'); }}>
      <span className="theme-knob" aria-hidden="true" />
      <span className="theme-icon sun"><SunIcon /></span>
      <span className="theme-icon moon"><MoonIcon /></span>
    </button>
  );
}
