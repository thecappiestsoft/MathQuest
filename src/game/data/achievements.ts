import type { SaveGame } from '../types';
import { CATEGORY_MAP } from '../math/engine';
import { LAND_ORDER } from './lands';
import { T } from '../i18n';

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  color: string;
  reward: { xp: number; crystals: number };
  check: (s: SaveGame, ctx: AchContext) => boolean;
  progress?: (s: SaveGame) => [number, number];
}
export interface AchContext { enabledLands: string[]; flawlessMission?: boolean; noHintBoss?: boolean }

function branchCorrect(s: SaveGame, branches: string[]): number {
  let n = 0;
  for (const [cat, st] of Object.entries(s.stats.byCategory)) if (branches.includes(CATEGORY_MAP[cat]?.branch)) n += st.ok;
  return n;
}
const totalDefeated = (s: SaveGame) => Object.values(s.defeated).reduce((a, b) => a + b, 0);

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_step', name: T('Pierwszy Krok', 'First Step'), desc: T('Rozwiąż poprawnie pierwsze zadanie.', 'Solve your first task correctly.'), icon: '👣', color: '#7cc85a', reward: { xp: 10, crystals: 5 }, check: (s) => s.stats.correct >= 1, progress: (s) => [Math.min(1, s.stats.correct), 1] },
  { id: 'matemag', name: T('Matemag', 'Mathemage'), desc: T('Udziel 20 poprawnych odpowiedzi.', 'Give 20 correct answers.'), icon: '🧙', color: '#8a62d8', reward: { xp: 50, crystals: 15 }, check: (s) => s.stats.correct >= 20, progress: (s) => [Math.min(20, s.stats.correct), 20] },
  { id: 'arcymatemag', name: T('Arcymatemag', 'Archmathemage'), desc: T('Udziel 100 poprawnych odpowiedzi.', 'Give 100 correct answers.'), icon: '🌟', color: '#e0a800', reward: { xp: 150, crystals: 40 }, check: (s) => s.stats.correct >= 100, progress: (s) => [Math.min(100, s.stats.correct), 100] },
  { id: 'goblin_slayer', name: T('Pogromca Goblinów', 'Goblin Slayer'), desc: T('Pokonaj pierwszego przeciwnika.', 'Defeat your first enemy.'), icon: '⚔️', color: '#e0794b', reward: { xp: 20, crystals: 10 }, check: (s) => totalDefeated(s) >= 1, progress: (s) => [Math.min(1, totalDefeated(s)), 1] },
  { id: 'hunter', name: T('Łowca Potworów', 'Monster Hunter'), desc: T('Wygraj 15 walk.', 'Win 15 battles.'), icon: '🏹', color: '#b3203f', reward: { xp: 80, crystals: 25 }, check: (s) => s.stats.battlesWon >= 15, progress: (s) => [Math.min(15, s.stats.battlesWon), 15] },
  { id: 'first_boss', name: T('Pogromca Chaosu', 'Chaos Breaker'), desc: T('Pokonaj pierwszego bossa.', 'Defeat your first boss.'), icon: '🏆', color: '#c8901a', reward: { xp: 50, crystals: 20 }, check: (s) => s.shards.length >= 1, progress: (s) => [Math.min(1, s.shards.length), 1] },
  { id: 'fraction_master', name: T('Mistrz Ułamków', 'Fraction Master'), desc: T('Ukończ Wyspy Ułamków.', 'Complete the Fraction Isles.'), icon: '🥧', color: '#2b9fc0', reward: { xp: 60, crystals: 20 }, check: (s) => s.shards.includes('wyspy') },
  { id: 'geo_genius', name: T('Geometryczny Geniusz', 'Geometric Genius'), desc: T('Rozwiąż 10 zadań geometrycznych.', 'Solve 10 geometry tasks.'), icon: '📐', color: '#8a62d8', reward: { xp: 60, crystals: 20 }, check: (s) => branchCorrect(s, ['geometria']) >= 10, progress: (s) => [Math.min(10, branchCorrect(s, ['geometria'])), 10] },
  { id: 'algebra_alchemist', name: T('Algebraiczny Alchemik', 'Algebraic Alchemist'), desc: T('Rozwiąż 10 zadań z algebry lub funkcji.', 'Solve 10 algebra or function tasks.'), icon: '⚗️', color: '#e0794b', reward: { xp: 60, crystals: 20 }, check: (s) => branchCorrect(s, ['algebra', 'funkcje']) >= 10, progress: (s) => [Math.min(10, branchCorrect(s, ['algebra', 'funkcje'])), 10] },
  { id: 'analyst', name: T('Analityk Losu', 'Analyst of Chance'), desc: T('Rozwiąż 10 zadań ze statystyki i prawdopodobieństwa.', 'Solve 10 statistics and probability tasks.'), icon: '🎲', color: '#d94b6b', reward: { xp: 60, crystals: 20 }, check: (s) => branchCorrect(s, ['statystyka']) >= 10, progress: (s) => [Math.min(10, branchCorrect(s, ['statystyka'])), 10] },
  { id: 'flawless', name: T('Bez Błędów', 'Flawless'), desc: T('Ukończ misję bez żadnej pomyłki.', 'Complete a mission without a single mistake.'), icon: '💯', color: '#159a6b', reward: { xp: 40, crystals: 15 }, check: (_s, c) => !!c.flawlessMission },
  { id: 'streak10', name: T('Nieomylny', 'Infallible'), desc: T('Odpowiedz poprawnie 10 razy z rzędu.', 'Answer correctly 10 times in a row.'), icon: '🔥', color: '#ff6b35', reward: { xp: 60, crystals: 20 }, check: (s) => s.stats.bestStreak >= 10, progress: (s) => [Math.min(10, s.stats.bestStreak), 10] },
  { id: 'independent', name: T('Samodzielny Umysł', 'Independent Mind'), desc: T('Pokonaj bossa bez użycia podpowiedzi.', 'Defeat a boss without using hints.'), icon: '🧠', color: '#5c6bc0', reward: { xp: 70, crystals: 25 }, check: (_s, c) => !!c.noHintBoss },
  { id: 'explorer', name: T('Odkrywca', 'Explorer'), desc: T('Odwiedź wszystkie dostępne krainy.', 'Visit all available realms.'), icon: '🧭', color: '#0e8fb0', reward: { xp: 100, crystals: 30 }, check: (s, c) => { const avail = LAND_ORDER.filter((l) => c.enabledLands.includes(l)); return avail.length >= 3 && avail.every((l) => s.visitedLands.includes(l)); }, progress: (s) => [s.visitedLands.length, 6] },
  { id: 'cartographer', name: T('Kartograf', 'Cartographer'), desc: T('Odkryj 15 miejsc na mapach krain.', 'Discover 15 places on the realm maps.'), icon: '🗺️', color: '#7a5c3e', reward: { xp: 60, crystals: 20 }, check: (s) => s.discovered.length >= 15, progress: (s) => [Math.min(15, s.discovered.length), 15] },
  { id: 'collector', name: T('Kolekcjoner', 'Collector'), desc: T('Zdobądź 14 elementów wyglądu.', 'Collect 14 appearance items.'), icon: '🎨', color: '#f472b6', reward: { xp: 50, crystals: 0 }, check: (s) => s.ownedCosmetics.length >= 14, progress: (s) => [Math.min(14, s.ownedCosmetics.length), 14] },
  { id: 'level5', name: T('Adept', 'Adept'), desc: T('Osiągnij 5. poziom postaci.', 'Reach character level 5.'), icon: '⭐', color: '#e0a800', reward: { xp: 0, crystals: 30 }, check: (s) => s.level >= 5, progress: (s) => [Math.min(5, s.level), 5] },
  { id: 'level10', name: T('Mistrz Akademii', 'Academy Master'), desc: T('Osiągnij 10. poziom postaci.', 'Reach character level 10.'), icon: '🎖️', color: '#c8901a', reward: { xp: 0, crystals: 60 }, check: (s) => s.level >= 10, progress: (s) => [Math.min(10, s.level), 10] },
  { id: 'dutiful', name: T('Sumienny', 'Dutiful'), desc: T('Ukończ 3 misje dzienne.', 'Complete 3 daily missions.'), icon: '📅', color: '#3fa34d', reward: { xp: 40, crystals: 15 }, check: (s) => s.stats.dailyDone >= 3, progress: (s) => [Math.min(3, s.stats.dailyDone), 3] },
  { id: 'guardian', name: T('Strażnik Równowagi', 'Guardian of Balance'), desc: T('Zbierz wszystkie 6 fragmentów Mocy Liczb.', 'Collect all 6 fragments of the Power of Numbers.'), icon: '💠', color: '#7ee0ff', reward: { xp: 200, crystals: 50 }, check: (s) => s.shards.length >= 6, progress: (s) => [s.shards.length, 6] },
  { id: 'savior', name: T('Mistrz Matemagii', 'Master of Mathemagic'), desc: T('Pokonaj Entropiona i przywróć równowagę światu.', 'Defeat Entropion and restore balance to the world.'), icon: '🌈', color: '#ff4fa3', reward: { xp: 300, crystals: 100 }, check: (s) => s.completedMissions.includes('final_entropion') },
];
