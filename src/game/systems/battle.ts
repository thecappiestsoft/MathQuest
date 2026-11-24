// Centralny system walki turowej. Czyste funkcje – UI tylko wyświetla stan.
import type { CategoryId, Difficulty, SaveGame, Task, TeacherConfig } from '../types';
import { ENEMY_MAP } from '../data/enemies';
import { LAND_MAP, LANDS } from '../data/lands';
import { createTask, pickCategory } from '../math/engine';
import { effectiveDifficulty, hintFactor, playerStats, SKILL_MAP } from './progression';
import { T } from '../i18n';

export const CHARGE_TURNS = 3;

export interface BattleLog { text: string; kind: 'player' | 'enemy' | 'info' | 'good' | 'bad' }
export interface BattleFx { kind: 'hit' | 'hurt' | 'special' | 'heal' | 'block' | 'crit'; amount: number; id: number }

export interface BattleState {
  enemyId: string;
  enemyHp: number;
  enemyMax: number;
  playerHp: number;
  playerMax: number;
  playerMp: number;
  playerMpMax: number;
  atk: number;
  def: number;
  turn: number;
  charge: number;
  phase: 'choose' | 'task' | 'won' | 'lost';
  skill: string | null;
  task: Task | null;
  shield: boolean;
  freeHintsLeft: number;
  hintsTotal: number;
  mistakes: number;
  correct: number;
  log: BattleLog[];
  fx: BattleFx[];
  pool: CategoryId[];
  baseDifficulty: Difficulty;
}

/** Pula kategorii zadań dla przeciwnika – zgodna z poziomem edukacyjnym gracza. */
export function enemyCategoryPool(save: SaveGame, enemyId: string, teacher: TeacherConfig): CategoryId[] {
  const enemy = ENEMY_MAP[enemyId];
  const level = save.eduLevel;
  let pool: CategoryId[];
  if (enemy.topicIdx.length === 0) {
    pool = LANDS.filter((l) => teacher.enabledLands.includes(l.id)).flatMap((l) => l.topics[level]);
  } else {
    const topics = LAND_MAP[enemy.land].topics[level];
    pool = enemy.topicIdx.filter((i) => i < topics.length).map((i) => topics[i]);
    if (!pool.length) pool = topics;
  }
  const allowed = pool.filter((c) => !teacher.disabledCategories.includes(c));
  return allowed.length ? allowed : pool;
}

export function createBattle(save: SaveGame, enemyId: string, teacher: TeacherConfig): BattleState {
  const enemy = ENEMY_MAP[enemyId];
  const st = playerStats(save);
  return {
    enemyId,
    enemyHp: enemy.hp,
    enemyMax: enemy.hp,
    playerHp: st.maxHp,
    playerMax: st.maxHp,
    playerMp: st.maxMp,
    playerMpMax: st.maxMp,
    atk: st.atk,
    def: st.def,
    turn: 1,
    charge: 0,
    phase: 'choose',
    skill: null,
    task: null,
    shield: false,
    freeHintsLeft: st.freeHints,
    hintsTotal: 0,
    mistakes: 0,
    correct: 0,
    log: [{ text: T(`${enemy.name} rzuca ci wyzwanie!`, `${enemy.name} challenges you!`), kind: 'info' }],
    fx: [],
    pool: enemyCategoryPool(save, enemyId, teacher),
    baseDifficulty: enemy.taskDifficulty,
  };
}

let fxId = 1;

export function chooseSkill(b: BattleState, skillId: string, teacher: TeacherConfig): BattleState {
  const sk = SKILL_MAP[skillId];
  if (!sk || b.phase !== 'choose' || b.playerMp < sk.mp) return b;
  const diff = effectiveDifficulty(b.baseDifficulty + sk.diffMod, teacher);
  const task = createTask(pickCategory(b.pool, teacher.disabledCategories), diff);
  return { ...b, phase: 'task', skill: skillId, task, playerMp: b.playerMp - sk.mp };
}

/** Anulowanie wyboru (zwrot many) – zanim gracz odpowie. */
export function cancelSkill(b: BattleState): BattleState {
  if (b.phase !== 'task' || !b.skill) return b;
  return { ...b, phase: 'choose', task: null, playerMp: b.playerMp + SKILL_MAP[b.skill].mp, skill: null };
}

export interface ResolveResult { state: BattleState; damage: number; taken: number }

export function resolveTurn(b: BattleState, ok: boolean, hints: number): ResolveResult {
  const enemy = ENEMY_MAP[b.enemyId];
  const sk = SKILL_MAP[b.skill ?? 'atak'];
  const task = b.task!;
  const s: BattleState = { ...b, log: [...b.log], fx: [] };
  const free = Math.min(hints, s.freeHintsLeft);
  s.freeHintsLeft -= free;
  const effHints = hints - free;
  s.hintsTotal += hints;
  let damage = 0, taken = 0;

  if (ok) {
    s.correct++;
    if (sk.effect === 'focus') {
      const mp = Math.min(20, s.playerMpMax - s.playerMp), hp = Math.min(10, s.playerMax - s.playerHp);
      s.playerMp += mp; s.playerHp += hp;
      s.log.push({ text: T(`Skupienie: +${mp} MP, +${hp} HP.`, `Focus: +${mp} MP, +${hp} HP.`), kind: 'good' });
      s.fx.push({ kind: 'heal', amount: mp + hp, id: fxId++ });
    } else {
      const base = 20 + 10 * (task.difficulty - 1);
      let mult = sk.mult;
      const crit = sk.effect === 'crit' && effHints === 0;
      if (crit) mult = 2.2;
      damage = Math.max(1, Math.round(base * mult * hintFactor(effHints) + s.atk * 0.6));
      s.enemyHp = Math.max(0, s.enemyHp - damage);
      s.log.push({ text: T(`${sk.name}: zadajesz ${damage} obrażeń${crit ? ' (KRYTYCZNE!)' : ''}.`, `${sk.name}: you deal ${damage} damage${crit ? ' (CRITICAL!)' : ''}.`), kind: 'player' });
      s.fx.push({ kind: crit ? 'crit' : 'hit', amount: damage, id: fxId++ });
      if (sk.effect === 'stun' && s.charge > 0) {
        s.charge = 0;
        s.log.push({ text: T(`Fala rozprasza ładowany atak przeciwnika!`, `The wave disperses the enemy's charging attack!`), kind: 'good' });
      }
    }
  } else {
    s.mistakes++;
    const hit = Math.max(3, Math.round(enemy.atk - s.def * 0.5));
    if (s.shield) {
      s.shield = false;
      s.log.push({ text: T('Kryształ Ochrony blokuje atak!', 'The Crystal of Protection blocks the attack!'), kind: 'good' });
      s.fx.push({ kind: 'block', amount: 0, id: fxId++ });
    } else {
      taken += hit;
      s.playerHp = Math.max(0, s.playerHp - hit);
      s.log.push({ text: T(`Błędna odpowiedź – ${enemy.name} atakuje: −${hit} HP.`, `Wrong answer – ${enemy.name} attacks: −${hit} HP.`), kind: 'enemy' });
      s.fx.push({ kind: 'hurt', amount: hit, id: fxId++ });
    }
  }

  if (s.enemyHp > 0 && s.playerHp > 0) {
    s.charge++;
    if (s.charge >= CHARGE_TURNS) {
      s.charge = 0;
      let sp = Math.max(5, Math.round(enemy.atk * 1.6 - s.def * 0.5));
      if (s.shield) {
        s.shield = false;
        s.log.push({ text: T(`${enemy.special}! Kryształ Ochrony pochłania cały atak.`, `${enemy.special}! The Crystal of Protection absorbs the whole attack.`), kind: 'good' });
        s.fx.push({ kind: 'block', amount: 0, id: fxId++ });
        sp = 0;
      } else if (ok) {
        sp = Math.round(sp / 2);
        s.log.push({ text: T(`${enemy.special}! Poprawna odpowiedź osłabia atak o połowę: −${sp} HP.`, `${enemy.special}! Your correct answer halves the attack: −${sp} HP.`), kind: 'enemy' });
      } else {
        s.log.push({ text: T(`${enemy.special}! Atak specjalny: −${sp} HP.`, `${enemy.special}! Special attack: −${sp} HP.`), kind: 'enemy' });
      }
      if (sp > 0) {
        taken += sp;
        s.playerHp = Math.max(0, s.playerHp - sp);
        s.fx.push({ kind: 'special', amount: sp, id: fxId++ });
      }
    } else if (s.charge === CHARGE_TURNS - 1) {
      s.log.push({ text: T(`${enemy.name} ładuje atak specjalny „${enemy.special}”!`, `${enemy.name} is charging the special attack “${enemy.special}”!`), kind: 'info' });
    }
  }

  s.playerMp = Math.min(s.playerMpMax, s.playerMp + 4);
  s.turn++;
  s.task = null;
  s.skill = null;
  if (s.enemyHp <= 0) {
    s.phase = 'won';
    s.log.push({ text: T(`${enemy.name} zostaje pokonany!`, `${enemy.name} is defeated!`), kind: 'good' });
  } else if (s.playerHp <= 0) {
    s.phase = 'lost';
    s.log.push({ text: T('Tracisz siły… Ale każdy mag może spróbować ponownie!', 'You run out of strength… But every mage can try again!'), kind: 'bad' });
  } else {
    s.phase = 'choose';
  }
  return { state: s, damage, taken };
}

/** Użycie przedmiotu w walce (nie zużywa tury). */
export function useBattleItem(b: BattleState, itemId: string): BattleState | null {
  if (b.phase !== 'choose') return null;
  const s: BattleState = { ...b, log: [...b.log], fx: [] };
  if (itemId === 'potion_hp') {
    if (s.playerHp >= s.playerMax) return null;
    const v = Math.min(50, s.playerMax - s.playerHp);
    s.playerHp += v;
    s.log.push({ text: T(`Mikstura Zdrowia: +${v} HP.`, `Health Potion: +${v} HP.`), kind: 'good' });
    s.fx.push({ kind: 'heal', amount: v, id: fxId++ });
  } else if (itemId === 'potion_mp') {
    if (s.playerMp >= s.playerMpMax) return null;
    const v = Math.min(30, s.playerMpMax - s.playerMp);
    s.playerMp += v;
    s.log.push({ text: T(`Eliksir Many: +${v} MP.`, `Mana Elixir: +${v} MP.`), kind: 'good' });
    s.fx.push({ kind: 'heal', amount: v, id: fxId++ });
  } else if (itemId === 'crystal_shield') {
    if (s.shield) return null;
    s.shield = true;
    s.log.push({ text: T('Kryształ Ochrony otacza cię tarczą.', 'The Crystal of Protection surrounds you with a shield.'), kind: 'good' });
  } else return null;
  return s;
}

export function battleRewards(enemyId: string): { xp: number; crystals: number } {
  const e = ENEMY_MAP[enemyId];
  return { xp: (20 + e.level * 10) * (e.boss ? 2 : 1), crystals: (5 + e.level * 2) * (e.boss ? 2 : 1) };
}
