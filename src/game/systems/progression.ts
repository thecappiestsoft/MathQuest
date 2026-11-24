// System rozwoju postaci: statystyki, doświadczenie, poziomy, nagrody, osiągnięcia.
import type { Difficulty, ItemBonus, MistakeType, SaveGame, Task, TeacherConfig } from '../types';
import { ITEM_MAP } from '../data/items';
import { ACHIEVEMENTS, type AchContext } from '../data/achievements';
import { CATEGORY_MAP } from '../math/engine';
import { today } from './storage';
import { T } from '../i18n';

export type GameEvent =
  | { type: 'levelup'; level: number; unlocks: string[] }
  | { type: 'achievement'; id: string; name: string; icon: string }
  | { type: 'item'; id: string; name: string; icon: string }
  | { type: 'info'; text: string; icon?: string };

export function xpToNext(level: number): number { return 200 + (level - 1) * 120; }

export interface PlayerStats { maxHp: number; maxMp: number; atk: number; def: number; freeHints: number; xpPct: number }

export function equipmentBonus(save: SaveGame): Required<ItemBonus> {
  const total: Required<ItemBonus> = { atk: 0, def: 0, hp: 0, mp: 0, xpPct: 0, freeHints: 0 };
  for (const id of Object.values(save.equipped)) {
    const b = id ? ITEM_MAP[id]?.bonus : undefined;
    if (!b) continue;
    for (const k of Object.keys(total) as (keyof ItemBonus)[]) total[k] += b[k] ?? 0;
  }
  return total;
}

export function playerStats(save: SaveGame): PlayerStats {
  const b = equipmentBonus(save);
  return {
    maxHp: 100 + (save.level - 1) * 12 + b.hp,
    maxMp: 50 + (save.level - 1) * 5 + b.mp,
    atk: 2 + save.level + b.atk,
    def: 2 + Math.floor(save.level / 2) + b.def,
    freeHints: b.freeHints,
    xpPct: b.xpPct,
  };
}

// ---- Umiejętności bojowe ----
export interface SkillDef { id: string; name: string; icon: string; mp: number; mult: number; diffMod: number; minLevel: number; desc: string; effect?: 'stun' | 'crit' | 'focus' }
export const SKILLS: SkillDef[] = [
  { id: 'atak', name: T('Atak Liczbowy', 'Number Strike'), icon: '✴️', mp: 0, mult: 1, diffMod: 0, minLevel: 1, desc: T('Podstawowy atak. Nie zużywa many.', 'Basic attack. Uses no mana.') },
  { id: 'skupienie', name: T('Skupienie', 'Focus'), icon: '🧘', mp: 0, mult: 0, diffMod: -1, minLevel: 1, desc: T('Łatwiejsze zadanie. Za poprawną odpowiedź: +20 MP i +10 HP (bez obrażeń).', 'Easier task. For a correct answer: +20 MP and +10 HP (no damage).'), effect: 'focus' },
  { id: 'rownanie', name: T('Magiczne Równanie', 'Magic Equation'), icon: '🌀', mp: 10, mult: 1.35, diffMod: 0, minLevel: 2, desc: T('Silniejszy atak (×1,35).', 'Stronger attack (×1.35).') },
  { id: 'fala', name: T('Geometryczna Fala', 'Geometric Wave'), icon: '🔷', mp: 14, mult: 1.15, diffMod: 0, minLevel: 3, desc: T('Atak ×1,15, który rozprasza ładowany atak specjalny wroga.', `Attack ×1.15 that disperses the enemy's charging special attack.`), effect: 'stun' },
  { id: 'umysl', name: T('Potęga Umysłu', 'Power of Mind'), icon: '🧠', mp: 18, mult: 1.7, diffMod: 1, minLevel: 5, desc: T('Trudniejsze zadanie, potężny cios (×1,7).', 'Harder task, mighty blow (×1.7).') },
  { id: 'kryt', name: T('Krytyczne Obliczenie', 'Critical Calculation'), icon: '💥', mp: 24, mult: 1.3, diffMod: 1, minLevel: 7, desc: T('Trudniejsze zadanie. Bez podpowiedzi – obrażenia ×2,2!', 'Harder task. Without hints – damage ×2.2!'), effect: 'crit' },
];
export const SKILL_MAP = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

export const LEVEL_REWARDS: Record<number, { text: string; items?: string[] }> = {
  2: { text: T('Nowa umiejętność: Magiczne Równanie', 'New skill: Magic Equation'), items: ['potion_hp'] },
  3: { text: T('Nowa umiejętność: Geometryczna Fala', 'New skill: Geometric Wave'), items: ['cos_aura_zielona'] },
  4: { text: T('Nowy strój: Szata Szmaragdowa', 'New outfit: Emerald Robe'), items: ['cos_robe_szmaragd', 'potion_mp'] },
  5: { text: T('Nowa umiejętność: Potęga Umysłu', 'New skill: Power of Mind'), items: ['cos_spell_bable'] },
  6: { text: T('Nowy kapelusz: Beret Uczonego', `New hat: Scholar's Cap`), items: ['cos_hat_beret', 'potion_hp'] },
  7: { text: T('Nowa umiejętność: Krytyczne Obliczenie', 'New skill: Critical Calculation'), items: ['crystal_shield'] },
  8: { text: T('Nowa szata: Szata Nocna', 'New robe: Night Robe'), items: ['cos_robe_nocna'] },
  9: { text: T('Nowy chowaniec: Ślimak Spirala', 'New companion: Spiral the Snail'), items: ['cos_pet_slimak'] },
  10: { text: T('Tytuł: Mistrz Akademii', 'Title: Academy Master'), items: ['cos_robe_grafit', 'potion_hp', 'potion_mp'] },
};

export function giveItem(save: SaveGame, id: string, events: GameEvent[]): void {
  const it = ITEM_MAP[id];
  if (!it) return;
  if (it.type === 'cosmetic') {
    if (save.ownedCosmetics.includes(id)) return;
    save.ownedCosmetics.push(id);
  } else {
    save.inventory[id] = (save.inventory[id] ?? 0) + 1;
  }
  events.push({ type: 'item', id, name: it.name, icon: it.icon });
}

export function addXp(save: SaveGame, base: number, events: GameEvent[]): number {
  const amount = Math.round(base * (1 + playerStats(save).xpPct / 100));
  save.xp += amount;
  while (save.xp >= xpToNext(save.level)) {
    save.xp -= xpToNext(save.level);
    save.level += 1;
    const rw = LEVEL_REWARDS[save.level];
    const unlocks = [T(`+12 HP, +5 MP, +1 atak`, `+12 HP, +5 MP, +1 attack`)];
    if (rw) unlocks.unshift(rw.text);
    events.push({ type: 'levelup', level: save.level, unlocks });
    rw?.items?.forEach((i) => giveItem(save, i, events));
    log(save, T(`Awans na poziom ${save.level}!`, `Level up: ${save.level}!`));
  }
  return amount;
}

export function log(save: SaveGame, text: string) { save.log.push({ t: Date.now(), text }); }

export function hintFactor(hints: number): number { return [1, 0.75, 0.5, 0.25][Math.min(3, hints)]; }

export function ensureDaily(save: SaveGame) {
  const d = today();
  if (save.daily.date !== d) save.daily = { date: d, solved: 0, battles: 0, streak: 0, claimed: [] };
  if (save.playToday.date !== d) save.playToday = { date: d, seconds: 0 };
}

/** Zapisuje wynik zadania w statystykach i zwraca zdobyte XP/kryształy. */
export function recordAnswer(save: SaveGame, task: Task, ok: boolean, hints: number, mistake: MistakeType | undefined, events: GameEvent[]): { xp: number; crystals: number } {
  ensureDaily(save);
  const cs = (save.stats.byCategory[task.category] ??= { ok: 0, bad: 0, hints: 0 });
  cs.hints += hints;
  save.stats.hintsUsed += hints;
  save.stats.tasksByLevel[task.eduLevel] = (save.stats.tasksByLevel[task.eduLevel] ?? 0) + 1;
  save.history.push({ t: Date.now(), cat: task.category, ok, diff: task.difficulty, hints, mistake: ok ? undefined : mistake });
  let xp = 0, crystals = 0;
  if (ok) {
    cs.ok++;
    save.stats.correct++;
    save.stats.streak++;
    save.stats.bestStreak = Math.max(save.stats.bestStreak, save.stats.streak);
    save.daily.solved++;
    save.daily.streak = Math.max(save.daily.streak, save.stats.streak);
    xp = addXp(save, Math.round(task.points * hintFactor(hints)), events);
    crystals = hints >= 3 ? 0 : task.difficulty;
    save.crystals += crystals;
  } else {
    cs.bad++;
    save.stats.wrong++;
    save.stats.streak = 0;
    if (mistake) save.stats.mistakes[mistake]++;
  }
  return { xp, crystals };
}

export function checkAchievements(save: SaveGame, teacher: TeacherConfig, events: GameEvent[], ctx: Partial<AchContext> = {}) {
  const full: AchContext = { enabledLands: teacher.enabledLands, ...ctx };
  for (const a of ACHIEVEMENTS) {
    if (save.achievements[a.id]) continue;
    if (a.check(save, full)) {
      save.achievements[a.id] = Date.now();
      events.push({ type: 'achievement', id: a.id, name: a.name, icon: a.icon });
      save.crystals += a.reward.crystals;
      if (a.reward.xp) addXp(save, a.reward.xp, events);
      log(save, T(`Osiągnięcie: ${a.name}`, `Achievement: ${a.name}`));
    }
  }
}

export function effectiveDifficulty(base: number, teacher: TeacherConfig): Difficulty {
  const d = base + teacher.difficultyMod;
  return (d < 1 ? 1 : d > 3 ? 3 : d) as Difficulty;
}

export function categoryName(id: string): string { return CATEGORY_MAP[id]?.name ?? id; }
