import { T } from './i18n';
// ===== Podstawowe typy domenowe gry MathQuest =====

export type EduLevel = 'A' | 'B' | 'C';
export type Difficulty = 1 | 2 | 3;

export const EDU_LEVELS: Record<EduLevel, { name: string; short: string; desc: string; icon: string }> = {
  A: { name: T('Szkoła podstawowa', 'Primary school'), short: T('Podstawówka', 'Primary'), desc: T('Działania, ułamki, procenty, figury, proste równania.', 'Operations, fractions, percentages, shapes, simple equations.'), icon: '🌱' },
  B: { name: T('Liceum', 'Secondary school'), short: T('Liceum', 'Secondary school'), desc: T('Funkcje, równania, trygonometria, logarytmy, prawdopodobieństwo.', 'Functions, equations, trigonometry, logarithms, probability.'), icon: '📐' },
  C: { name: T('Technikum', 'Technical school'), short: T('Technikum', 'Technical school'), desc: T('Finanse, jednostki, kosztorysy, obliczenia techniczne, analiza danych.', 'Finance, units, cost estimates, technical calculations, data analysis.'), icon: '⚙️' },
};

export const DIFFICULTY_NAMES: Record<Difficulty, string> = { 1: T('Łatwe', 'Easy'), 2: T('Średnie', 'Medium'), 3: T('Trudne', 'Hard') };

// ----- Zadania -----

export type TaskAnswer =
  | { kind: 'number'; value: number; tolerance?: number; unit?: string; display: string }
  | { kind: 'choice'; options: string[]; correct: number }
  | { kind: 'order'; items: string[]; /** prawidłowa kolejność jako indeksy items */ correct: number[]; instruction: string }
  | { kind: 'match'; left: string[]; right: string[]; /** correct[i] = indeks w right dla left[i] */ correct: number[] }
  | { kind: 'point'; x: number; y: number; range: number; curve?: CurveSpec }
  | { kind: 'fill'; template: string; /** wartości kolejnych luk {0},{1}... */ values: number[]; tolerance?: number }
  | { kind: 'error'; steps: string[]; wrong: number }
  | { kind: 'sort'; items: string[]; bins: string[]; /** correct[i] = indeks kosza dla items[i] */ correct: number[] };

export type CurveSpec =
  | { type: 'linear'; a: number; b: number }
  | { type: 'quadratic'; a: number; b: number; c: number }
  | { type: 'points'; pts: [number, number][] };

/** Opcjonalna ilustracja do zadania (renderowana jako SVG). */
export type TaskVisual =
  | { type: 'rect'; w: number; h: number; unit: string }
  | { type: 'square'; a: number; unit: string }
  | { type: 'triangle'; base: number; height: number; unit: string; sides?: [number, number, number] }
  | { type: 'rightTriangle'; a: string; b: string; c: string; angle?: string }
  | { type: 'circle'; r: number; unit: string }
  | { type: 'trapezoid'; a: number; b: number; h: number; unit: string }
  | { type: 'cuboid'; a: number; b: number; c: number; unit: string }
  | { type: 'cylinder'; r: number; h: number; unit: string }
  | { type: 'bars'; labels: string[]; values: number[]; title: string }
  | { type: 'table'; head: string[]; rows: (string | number)[][] }
  | { type: 'fractionBar'; num: number; den: number };

export interface Task {
  id: string;
  category: CategoryId;
  eduLevel: EduLevel;
  difficulty: Difficulty;
  prompt: string;
  visual?: TaskVisual;
  answer: TaskAnswer;
  /** Rozwiązanie krok po kroku. */
  steps: string[];
  /** Wskazówka (poziom 1) i podpowiedź z pierwszym krokiem (poziom 2). */
  hints: [string, string];
  /** Krótkie wyjaśnienie / informacja zwrotna. */
  explanation: string;
  points: number;
}

export type CategoryId = string;

export interface CategoryDef {
  id: CategoryId;
  name: string;
  level: EduLevel;
  /** Dział – do statystyk i panelu nauczyciela. */
  branch: Branch;
  generate: (difficulty: Difficulty, rng: Rng) => Omit<Task, 'id' | 'category' | 'eduLevel' | 'difficulty' | 'points'>;
}

export type Branch = 'arytmetyka' | 'ulamki' | 'geometria' | 'algebra' | 'funkcje' | 'analiza' | 'statystyka' | 'technika';
export const BRANCH_NAMES: Record<Branch, string> = {
  arytmetyka: T('Arytmetyka', 'Arithmetic'),
  ulamki: T('Ułamki, procenty, proporcje', 'Fractions, percentages, proportions'),
  geometria: T('Geometria', 'Geometry'),
  algebra: T('Algebra', 'Algebra'),
  funkcje: T('Funkcje', 'Functions'),
  analiza: T('Ciągi, trygonometria, logarytmy', 'Sequences, trigonometry, logarithms'),
  statystyka: T('Statystyka i prawdopodobieństwo', 'Statistics and probability'),
  technika: T('Zastosowania praktyczne', 'Practical applications'),
};

export interface Rng {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: readonly T[]): T[];
  chance(p: number): boolean;
}

// ----- Świat -----

export type LandId = 'dolina' | 'wyspy' | 'gory' | 'miasto' | 'kosmos' | 'twierdza';

export interface LocationDef {
  id: string;
  name: string;
  kind: 'start' | 'explore' | 'mission' | 'boss';
  desc: string;
  x: number; // pozycja na scenie krainy (0-100)
  y: number;
  icon: string;
}

export interface LandDef {
  id: LandId;
  order: number;
  name: string;
  subtitle: string;
  desc: string;
  topics: Record<EduLevel, CategoryId[]>;
  topicNames: Record<EduLevel, string>;
  difficulty: Difficulty;
  theme: { sky: [string, string]; ground: string; accent: string; dark: string };
  mapPos: { x: number; y: number };
  locations: LocationDef[];
  enemies: string[];
  boss: string;
  shardName: string;
}

export type MonsterShape = 'goblin' | 'blob' | 'golem' | 'cube' | 'pyramid' | 'shadow' | 'dragon' | 'orb' | 'king' | 'wizard' | 'titan' | 'dice';

export interface EnemyDef {
  id: string;
  name: string;
  land: LandId;
  level: number;
  hp: number;
  atk: number;
  desc: string;
  shape: MonsterShape;
  colors: [string, string];
  glyph: string;
  special: string;
  /** Kategorie zadań – indeksy w topics krainy (dla danego poziomu). */
  topicIdx: number[];
  boss?: boolean;
  taskDifficulty: Difficulty;
}

// ----- Misje -----

export type MissionStage =
  | { type: 'story'; speaker: string; text: string }
  | { type: 'puzzle'; title: string; text: string; count: number; topicIdx?: number[]; difficulty?: Difficulty }
  | { type: 'battle'; enemy: string; text: string }
  | { type: 'explore'; title: string; text: string; choices: { label: string; outcome: string }[]; find: string };

export type MissionKind = 'main' | 'side' | 'daily' | 'special';

export interface MissionDef {
  id: string;
  land: LandId | null;
  kind: MissionKind;
  title: string;
  desc: string;
  goal: string;
  location?: string;
  stages: MissionStage[];
  reward: { xp: number; crystals: number; items?: string[] };
  /** Misje wymagane do odblokowania. */
  requires: string[];
}

// ----- Przedmioty -----

export type ItemSlot = 'wand' | 'book' | 'amulet' | 'cloak' | 'ring';
export type ItemType = ItemSlot | 'potion' | 'crystal' | 'cosmetic';

export interface ItemBonus {
  atk?: number;
  def?: number;
  hp?: number;
  mp?: number;
  xpPct?: number;
  freeHints?: number;
}

export interface ItemDef {
  id: string;
  name: string;
  type: ItemType;
  desc: string;
  icon: string;
  rarity: 'zwykły' | 'rzadki' | 'epicki' | 'legendarny';
  bonus?: ItemBonus;
  /** Dla kosmetyków: co zmienia w wyglądzie postaci. */
  cosmetic?: { part: 'robe' | 'hat' | 'aura' | 'pet' | 'spell'; value: string };
  price?: number;
  minLevel?: number;
}

// ----- Zapis gry -----

export interface AnswerRecord {
  t: number;
  cat: CategoryId;
  ok: boolean;
  diff: Difficulty;
  hints: number;
  mistake?: MistakeType;
}

export type MistakeType = 'znak' | 'rzad' | 'zaokraglenie' | 'kolejnosc' | 'inny';
export const MISTAKE_NAMES: Record<MistakeType, string> = {
  znak: T('Błąd znaku (minus)', 'Sign error (minus)'),
  rzad: T('Błąd rzędu wielkości (przecinek / jednostki)', 'Order-of-magnitude error (decimal point / units)'),
  zaokraglenie: T('Niedokładne zaokrąglenie', 'Inaccurate rounding'),
  kolejnosc: T('Zła kolejność / dopasowanie elementów', 'Wrong order / matching'),
  inny: T('Inny błąd rachunkowy', 'Other calculation error'),
};

export interface CategoryStats { ok: number; bad: number; hints: number }

export interface Appearance { robe: string; hat: string; aura: string; pet: string; spell: string }

export interface SaveGame {
  schema: number;
  profileId: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  eduLevel: EduLevel;
  tutorialDone: boolean;
  level: number;
  xp: number;
  crystals: number;
  hp: number;
  mp: number;
  inventory: Record<string, number>;
  equipped: Partial<Record<ItemSlot, string>>;
  ownedCosmetics: string[];
  appearance: Appearance;
  unlockedLands: LandId[];
  visitedLands: LandId[];
  discovered: string[]; // id lokacji
  shards: LandId[];
  completedMissions: string[];
  missionProgress: Record<string, number>; // id misji -> indeks etapu
  missionFlawless: Record<string, boolean>;
  activeMission: string | null;
  achievements: Record<string, number>; // id -> timestamp
  defeated: Record<string, number>; // enemy id -> liczba
  stats: {
    correct: number;
    wrong: number;
    streak: number;
    bestStreak: number;
    battlesWon: number;
    battlesLost: number;
    hintsUsed: number;
    playSeconds: number;
    byCategory: Record<CategoryId, CategoryStats>;
    mistakes: Record<MistakeType, number>;
    dailyDone: number;
    tasksByLevel: Record<EduLevel, number>;
  };
  history: AnswerRecord[];
  daily: { date: string; solved: number; battles: number; streak: number; claimed: string[] };
  playToday: { date: string; seconds: number };
  log: { t: number; text: string }[];
}

export interface Settings {
  sound: boolean;
  reduceMotion: boolean;
  textScale: number;
  highContrast: boolean;
}

export interface TeacherConfig {
  pinHash: string | null;
  enabledLands: LandId[];
  disabledCategories: CategoryId[];
  forcedLevel: EduLevel | null;
  difficultyMod: -1 | 0 | 1;
  dailyLimitMin: number; // 0 = bez limitu
  assignedMission: string | null;
}
