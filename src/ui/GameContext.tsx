import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { EduLevel, LandId, SaveGame, Settings, TeacherConfig } from '../game/types';
import { newSave, repository } from '../game/systems/storage';
import { takeRestore } from '../game/i18n';
import { ensureDaily, type GameEvent } from '../game/systems/progression';
import { setSoundEnabled, sfx } from './sound';
import { T } from '../game/i18n';

export type Screen =
  | { id: 'title' }
  | { id: 'profiles' }
  | { id: 'level'; first?: boolean }
  | { id: 'tutorial' }
  | { id: 'hub' }
  | { id: 'map' }
  | { id: 'land'; land: LandId }
  | { id: 'mission'; missionId: string }
  | { id: 'encounter'; land: LandId; locationId: string }
  | { id: 'practice'; category?: string }
  | { id: 'inventory' }
  | { id: 'character' }
  | { id: 'journal' }
  | { id: 'achievements' }
  | { id: 'stats' }
  | { id: 'settings' }
  | { id: 'teacher' }
  | { id: 'ending' };

export interface Toast { id: number; icon: string; text: string; kind: 'item' | 'achievement' | 'info' | 'level' }

interface GameCtx {
  save: SaveGame | null;
  settings: Settings;
  teacher: TeacherConfig;
  screen: Screen;
  go: (s: Screen) => void;
  update: (fn: (draft: SaveGame, events: GameEvent[]) => void) => GameEvent[];
  setSettings: (s: Settings) => void;
  setTeacher: (t: TeacherConfig) => void;
  createProfile: (name: string, level: EduLevel) => void;
  loadProfile: (id: string) => void;
  logout: () => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  levelUp: { level: number; unlocks: string[] } | null;
  closeLevelUp: () => void;
  pushToast: (icon: string, text: string, kind?: Toast['kind']) => void;
}

const Ctx = createContext<GameCtx | null>(null);

export function useGame(): GameCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('Brak GameProvider');
  return c;
}
/** Wymusza istnienie aktywnego profilu (ekrany gry). */
export function useSave(): SaveGame {
  const { save } = useGame();
  if (!save) throw new Error('Brak profilu');
  return save;
}

let toastId = 1;

export function GameProvider({ children }: { children: ReactNode }) {
  const [restore] = useState(() => takeRestore());
  const [save, setSave] = useState<SaveGame | null>(() => {
    if (!restore?.profileId) return null;
    const s = repository.loadSave(restore.profileId);
    if (s) ensureDaily(s);
    return s;
  });
  const [settings, setSettingsState] = useState<Settings>(() => repository.loadSettings());
  const [teacher, setTeacherState] = useState<TeacherConfig>(() => repository.loadTeacher());
  const [screen, setScreen] = useState<Screen>(() => (restore?.screen && (restore.profileId || (restore.screen as Screen).id === 'title' || (restore.screen as Screen).id === 'profiles' || (restore.screen as Screen).id === 'teacher') ? restore.screen as Screen : { id: 'title' }));
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [levelUp, setLevelUp] = useState<{ level: number; unlocks: string[] } | null>(null);
  const saveRef = useRef<SaveGame | null>(null);
  saveRef.current = save;

  useEffect(() => { setSoundEnabled(settings.sound); }, [settings.sound]);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--text-scale', String(settings.textScale));
    root.dataset.motion = settings.reduceMotion ? 'reduce' : 'full';
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
  }, [settings]);

  const pushToast = useCallback((icon: string, text: string, kind: Toast['kind'] = 'info') => {
    const id = toastId++;
    setToasts((t) => [...t.slice(-3), { id, icon, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const handleEvents = useCallback((events: GameEvent[]) => {
    for (const e of events) {
      if (e.type === 'levelup') { setLevelUp({ level: e.level, unlocks: e.unlocks }); sfx('levelup'); }
      else if (e.type === 'achievement') { pushToast(e.icon, T(`Osiągnięcie: ${e.name}`, `Achievement: ${e.name}`), 'achievement'); sfx('magic'); }
      else if (e.type === 'item') pushToast(e.icon, T(`Nowy przedmiot: ${e.name}`, `New item: ${e.name}`), 'item');
      else pushToast(e.icon ?? '✨', e.text, 'info');
    }
  }, [pushToast]);

  const update = useCallback((fn: (draft: SaveGame, events: GameEvent[]) => void) => {
    const cur = saveRef.current;
    if (!cur) return [];
    const draft: SaveGame = structuredClone(cur);
    const events: GameEvent[] = [];
    ensureDaily(draft);
    fn(draft, events);
    saveRef.current = draft;
    setSave(draft);
    repository.writeSave(draft);
    handleEvents(events);
    return events;
  }, [handleEvents]);

  // licznik czasu gry (statystyki + limit nauczyciela)
  useEffect(() => {
    if (!save) return;
    const iv = setInterval(() => {
      if (document.hidden) return;
      const cur = saveRef.current;
      if (!cur) return;
      const draft = structuredClone(cur);
      ensureDaily(draft);
      draft.stats.playSeconds += 15;
      draft.playToday.seconds += 15;
      saveRef.current = draft;
      setSave(draft);
      repository.writeSave(draft);
    }, 15000);
    return () => clearInterval(iv);
  }, [save?.profileId]); // eslint-disable-line react-hooks/exhaustive-deps

  // poziom narzucony przez nauczyciela
  useEffect(() => {
    if (save && teacher.forcedLevel && save.eduLevel !== teacher.forcedLevel) {
      update((d) => { d.eduLevel = teacher.forcedLevel!; });
    }
  }, [teacher.forcedLevel, save?.profileId]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<GameCtx>(() => ({
    save, settings, teacher, screen, toasts, levelUp, pushToast,
    go: (s) => { setScreen(s); window.scrollTo({ top: 0 }); },
    update,
    setSettings: (s) => { setSettingsState(s); repository.writeSettings(s); },
    setTeacher: (t) => { setTeacherState(t); repository.writeTeacher(t); },
    createProfile: (name, level) => {
      const s = newSave(name, teacher.forcedLevel ?? level);
      repository.writeSave(s);
      setSave(s);
      setScreen({ id: 'tutorial' });
    },
    loadProfile: (id) => {
      const s = repository.loadSave(id);
      if (!s) return;
      ensureDaily(s);
      setSave(s);
      setScreen(s.tutorialDone ? { id: 'hub' } : { id: 'tutorial' });
    },
    logout: () => { setSave(null); setScreen({ id: 'profiles' }); },
    dismissToast: (id) => setToasts((t) => t.filter((x) => x.id !== id)),
    closeLevelUp: () => setLevelUp(null),
  }), [save, settings, teacher, screen, toasts, levelUp, update, pushToast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
