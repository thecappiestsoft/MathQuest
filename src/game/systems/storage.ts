// Centralny system zapisu danych.
// Interfejs repozytorium pozwala w przyszłości podmienić localStorage na backend (REST/IndexedDB).
import type { EduLevel, LandId, SaveGame, Settings, TeacherConfig } from '../types';
import { LAND_ORDER } from '../data/lands';
import { DEFAULT_COSMETICS } from '../data/items';
import { T } from '../i18n';

export const SCHEMA_VERSION = 2;

export interface ProfileSummary { id: string; name: string; eduLevel: EduLevel; level: number; updatedAt: number; shards: number }

export interface SaveRepository {
  listProfiles(): ProfileSummary[];
  loadSave(id: string): SaveGame | null;
  writeSave(save: SaveGame): void;
  deleteSave(id: string): void;
  loadSettings(): Settings;
  writeSettings(s: Settings): void;
  loadTeacher(): TeacherConfig;
  writeTeacher(t: TeacherConfig): void;
}

const PREFIX = 'mathquest:v1:';

export const DEFAULT_SETTINGS: Settings = { sound: true, reduceMotion: false, textScale: 1, highContrast: false };
export const DEFAULT_TEACHER: TeacherConfig = { pinHash: null, enabledLands: [...LAND_ORDER], disabledCategories: [], forcedLevel: null, difficultyMod: 0, dailyLimitMin: 0, assignedMission: null };

function safeGet(key: string): string | null {
  try { return localStorage.getItem(PREFIX + key); } catch { return null; }
}
function safeSet(key: string, value: string): void {
  try { localStorage.setItem(PREFIX + key, value); } catch { /* brak miejsca lub tryb prywatny */ }
}
function safeDel(key: string): void {
  try { localStorage.removeItem(PREFIX + key); } catch { /* ignoruj */ }
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function newSave(name: string, eduLevel: EduLevel): SaveGame {
  const now = Date.now();
  return {
    schema: SCHEMA_VERSION,
    profileId: 'p' + now.toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    name,
    createdAt: now,
    updatedAt: now,
    eduLevel,
    tutorialDone: false,
    level: 1,
    xp: 0,
    crystals: 20,
    hp: 100,
    mp: 50,
    inventory: { potion_hp: 2, potion_mp: 1 },
    equipped: { wand: 'wand_novice', book: 'book_notes' },
    ownedCosmetics: [...DEFAULT_COSMETICS],
    appearance: { robe: '#6d4bd8', hat: 'pointy', aura: 'none', pet: 'none', spell: 'sparks' },
    unlockedLands: ['dolina'],
    visitedLands: [],
    discovered: [],
    shards: [],
    completedMissions: [],
    missionProgress: {},
    missionFlawless: {},
    activeMission: null,
    achievements: {},
    defeated: {},
    stats: { correct: 0, wrong: 0, streak: 0, bestStreak: 0, battlesWon: 0, battlesLost: 0, hintsUsed: 0, playSeconds: 0, byCategory: {}, mistakes: { znak: 0, rzad: 0, zaokraglenie: 0, kolejnosc: 0, inny: 0 }, dailyDone: 0, tasksByLevel: { A: 0, B: 0, C: 0 } },
    history: [],
    daily: { date: today(), solved: 0, battles: 0, streak: 0, claimed: [] },
    playToday: { date: today(), seconds: 0 },
    log: [{ t: now, text: T('Rozpoczęcie nauki w Akademii Matemagii.', 'Started studying at the Academy of Mathemagic.') }],
  };
}

/** Migracja starszych zapisów – uzupełnia brakujące pola. */
export function migrate(raw: Partial<SaveGame> & { profileId: string; name: string }): SaveGame {
  const base = newSave(raw.name, (raw.eduLevel as EduLevel) ?? 'A');
  const merged: SaveGame = { ...base, ...raw, stats: { ...base.stats, ...(raw.stats ?? {}) } } as SaveGame;
  merged.stats.mistakes = { ...base.stats.mistakes, ...(raw.stats?.mistakes ?? {}) };
  merged.stats.tasksByLevel = { ...base.stats.tasksByLevel, ...(raw.stats?.tasksByLevel ?? {}) };
  merged.unlockedLands = (merged.unlockedLands ?? ['dolina']).filter((l): l is LandId => LAND_ORDER.includes(l));
  merged.schema = SCHEMA_VERSION;
  return merged;
}

export class LocalStorageRepository implements SaveRepository {
  listProfiles(): ProfileSummary[] {
    try { return JSON.parse(safeGet('profiles') ?? '[]'); } catch { return []; }
  }
  private writeIndex(list: ProfileSummary[]) { safeSet('profiles', JSON.stringify(list)); }
  loadSave(id: string): SaveGame | null {
    const raw = safeGet('save:' + id);
    if (!raw) return null;
    try { return migrate(JSON.parse(raw)); } catch { return null; }
  }
  writeSave(save: SaveGame): void {
    save.updatedAt = Date.now();
    if (save.history.length > 600) save.history = save.history.slice(-600);
    if (save.log.length > 80) save.log = save.log.slice(-80);
    safeSet('save:' + save.profileId, JSON.stringify(save));
    const list = this.listProfiles().filter((p) => p.id !== save.profileId);
    list.push({ id: save.profileId, name: save.name, eduLevel: save.eduLevel, level: save.level, updatedAt: save.updatedAt, shards: save.shards.length });
    list.sort((a, b) => b.updatedAt - a.updatedAt);
    this.writeIndex(list);
  }
  deleteSave(id: string): void {
    safeDel('save:' + id);
    this.writeIndex(this.listProfiles().filter((p) => p.id !== id));
  }
  loadSettings(): Settings {
    try { return { ...DEFAULT_SETTINGS, ...JSON.parse(safeGet('settings') ?? '{}') }; } catch { return { ...DEFAULT_SETTINGS }; }
  }
  writeSettings(s: Settings): void { safeSet('settings', JSON.stringify(s)); }
  loadTeacher(): TeacherConfig {
    try { return { ...DEFAULT_TEACHER, ...JSON.parse(safeGet('teacher') ?? '{}') }; } catch { return { ...DEFAULT_TEACHER }; }
  }
  writeTeacher(t: TeacherConfig): void { safeSet('teacher', JSON.stringify(t)); }
}

export const repository: SaveRepository = new LocalStorageRepository();

/** Skrót PIN-u nauczyciela (SHA-256, z zapasowym prostym skrótem). */
export async function hashPin(pin: string): Promise<string> {
  const data = 'mathquest-salt:' + pin;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let h = 5381;
    for (let i = 0; i < data.length; i++) h = ((h << 5) + h + data.charCodeAt(i)) >>> 0;
    return 'djb' + h.toString(16);
  }
}
