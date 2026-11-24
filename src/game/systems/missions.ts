// Centralny system misji i dostępności krain.
import type { LandId, MissionDef, SaveGame, TeacherConfig } from '../types';
import { LAND_MAP, LAND_ORDER } from '../data/lands';
import { DAILY_POOL, MISSION_MAP, MISSIONS, type DailyDef } from '../data/missions';
import { addXp, checkAchievements, giveItem, log, type GameEvent } from './progression';
import { today } from './storage';
import { T } from '../i18n';

export function isLandEnabled(land: LandId, teacher: TeacherConfig) { return teacher.enabledLands.includes(land); }

export function isLandUnlocked(save: SaveGame, land: LandId, teacher: TeacherConfig): boolean {
  if (!isLandEnabled(land, teacher)) return false;
  if (save.unlockedLands.includes(land)) return true;
  const idx = LAND_ORDER.indexOf(land);
  for (let i = idx - 1; i >= 0; i--) {
    const prev = LAND_ORDER[i];
    if (!isLandEnabled(prev, teacher)) continue;
    return save.completedMissions.includes(`${prev}_boss`);
  }
  return true; // brak wcześniejszych aktywnych krain
}

function requirementMet(save: SaveGame, req: string, teacher: TeacherConfig): boolean {
  if (save.completedMissions.includes(req)) return true;
  const m = MISSION_MAP[req];
  return !!m?.land && !isLandEnabled(m.land, teacher);
}

export type MissionStatus = 'locked' | 'available' | 'active' | 'done';

export function missionStatus(save: SaveGame, mission: MissionDef, teacher: TeacherConfig): MissionStatus {
  if (save.completedMissions.includes(mission.id)) return 'done';
  const assigned = teacher.assignedMission === mission.id;
  if (!assigned) {
    if (mission.land && !isLandUnlocked(save, mission.land, teacher)) return 'locked';
    if (!mission.requires.every((r) => requirementMet(save, r, teacher))) return 'locked';
  }
  return (save.missionProgress[mission.id] ?? 0) > 0 ? 'active' : 'available';
}

export function missionsForLand(land: LandId): MissionDef[] { return MISSIONS.filter((m) => m.land === land); }

export function landProgress(save: SaveGame, land: LandId) {
  const ms = missionsForLand(land);
  const done = ms.filter((m) => save.completedMissions.includes(m.id)).length;
  return { done, total: ms.length, bossDone: save.completedMissions.includes(`${land}_boss`) };
}

export function bossAvailable(save: SaveGame, land: LandId, teacher: TeacherConfig) {
  const m = MISSION_MAP[`${land}_boss`];
  return m ? missionStatus(save, m, teacher) !== 'locked' : false;
}

export function lockReason(save: SaveGame, mission: MissionDef, teacher: TeacherConfig): string {
  if (mission.land && !isLandEnabled(mission.land, teacher)) return T('Kraina wyłączona przez nauczyciela.', 'Realm disabled by the teacher.');
  if (mission.land && !isLandUnlocked(save, mission.land, teacher)) return T('Kraina jest jeszcze zablokowana.', 'This realm is still locked.');
  const missing = mission.requires.filter((r) => !requirementMet(save, r, teacher)).map((r) => MISSION_MAP[r]?.title ?? r);
  return missing.length ? T(`Najpierw ukończ: ${missing.join(', ')}.`, `First complete: ${missing.join(', ')}.`) : '';
}

/** Ukończenie misji – przyznanie nagród, fragmentów i odblokowanie kolejnej krainy. */
export function completeMission(save: SaveGame, mission: MissionDef, teacher: TeacherConfig, flawless: boolean, events: GameEvent[]) {
  if (save.completedMissions.includes(mission.id)) return;
  save.completedMissions.push(mission.id);
  delete save.missionProgress[mission.id];
  if (save.activeMission === mission.id) save.activeMission = null;
  save.crystals += mission.reward.crystals;
  addXp(save, mission.reward.xp, events);
  mission.reward.items?.forEach((i) => giveItem(save, i, events));
  log(save, T(`Ukończono misję: ${mission.title}`, `Mission completed: ${mission.title}`));
  if (teacher.assignedMission === mission.id) events.push({ type: 'info', text: T('Misja zadana przez nauczyciela ukończona!', 'Mission assigned by the teacher completed!'), icon: '🍎' });
  if (mission.id.endsWith('_boss') && mission.land) {
    const land = mission.land;
    if (!save.shards.includes(land)) {
      save.shards.push(land);
      events.push({ type: 'info', text: T(`Zdobyto ${LAND_MAP[land].shardName}!`, `Obtained: ${LAND_MAP[land].shardName}!`), icon: '💠' });
      addXp(save, 150, events); // za ukończenie krainy
    }
    const next = LAND_ORDER[LAND_ORDER.indexOf(land) + 1];
    if (next && !save.unlockedLands.includes(next)) {
      save.unlockedLands.push(next);
      events.push({ type: 'info', text: T(`Odblokowano krainę: ${LAND_MAP[next].name}!`, `Realm unlocked: ${LAND_MAP[next].name}!`), icon: '🗺️' });
      log(save, T(`Odblokowano krainę: ${LAND_MAP[next].name}`, `Realm unlocked: ${LAND_MAP[next].name}`));
    }
  }
  checkAchievements(save, teacher, events, { flawlessMission: flawless });
}

// ---- Misje dzienne ----
function hashStr(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

export function dailyMissions(date = today()): DailyDef[] {
  const h = hashStr(date);
  const solved = DAILY_POOL.filter((d) => d.metric === 'solved');
  const battles = DAILY_POOL.filter((d) => d.metric === 'battles');
  const streak = DAILY_POOL.filter((d) => d.metric === 'streak');
  return [solved[h % solved.length], battles[(h >> 3) % battles.length], streak[(h >> 5) % streak.length]];
}

export function dailyValue(save: SaveGame, d: DailyDef): number {
  if (save.daily.date !== today()) return 0;
  return d.metric === 'solved' ? save.daily.solved : d.metric === 'battles' ? save.daily.battles : save.daily.streak;
}

export function claimDaily(save: SaveGame, d: DailyDef, teacher: TeacherConfig, events: GameEvent[]): boolean {
  if (save.daily.claimed.includes(d.id) || dailyValue(save, d) < d.target) return false;
  save.daily.claimed.push(d.id);
  save.crystals += d.reward.crystals;
  addXp(save, d.reward.xp, events);
  save.stats.dailyDone++;
  log(save, T(`Misja dzienna: ${d.title}`, `Daily mission: ${d.title}`));
  checkAchievements(save, teacher, events);
  return true;
}

/** Kategorie dla etapu-zagadki misji. */
export function puzzlePool(save: SaveGame, mission: MissionDef, topicIdx: number[] | undefined, teacher: TeacherConfig): string[] {
  const lvl = save.eduLevel;
  let pool: string[];
  if (!mission.land) {
    const lands = LAND_ORDER.filter((l) => isLandEnabled(l, teacher) && (save.unlockedLands.includes(l) || mission.id === 'final_entropion'));
    pool = lands.flatMap((l) => LAND_MAP[l].topics[lvl]);
  } else {
    const topics = LAND_MAP[mission.land].topics[lvl];
    pool = topicIdx ? topicIdx.filter((i) => i < topics.length).map((i) => topics[i]) : topics;
    if (!pool.length) pool = topics;
  }
  const allowed = pool.filter((c) => !teacher.disabledCategories.includes(c));
  return allowed.length ? allowed : pool;
}
