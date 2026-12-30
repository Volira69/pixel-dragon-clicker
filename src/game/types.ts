export type BuildingId =
  | 'nest'
  | 'gnomes'
  | 'mill'
  | 'forge'
  | 'alchemy'
  | 'library'
  | 'airship'
  | 'volcano'
  | 'observatory'
  | 'tax'
  | 'clocktower'
  | 'moon'
  | 'starport';

export type BranchId = 'root' | 'claw' | 'wealth' | 'horde';

export type EternalId =
  | 'golden_scale'
  | 'strong_paw'
  | 'dragon_luck'
  | 'full_belly'
  | 'star_magnet'
  | 'crit_fang'
  | 'sharp_claws'
  | 'deep_dream'
  | 'golden_stash'
  | 'haggle'
  | 'eagle_ear'
  | 'golden_bait'
  | 'long_moment'
  | 'rich_vein'
  | 'ancient_wisdom'
  | 'star_legacy'
  | 'companion';

export type IconName =
  | 'root'
  | 'claw'
  | 'crit'
  | 'coin'
  | 'eye'
  | 'sale'
  | 'crown'
  | 'star'
  | 'paw'
  | 'luck'
  | 'magnet'
  | 'heart'
  | 'wing'
  | 'tree'
  | 'clock'
  | 'gem'
  | 'moon'
  | 'bolt'
  | 'flame'
  | 'feather'
  | 'shield'
  | 'sun'
  | 'jar'
  | 'scroll'
  | `building:${BuildingId}`;

export type EventKind = 'bird' | 'beetle' | 'firefly' | 'meteor' | 'spirit' | 'wishstar' | 'rain' | 'vein' | 'whale';

/**
 * coins — one-time gold; buff — temporary click multiplier;
 * income — temporary income multiplier; shower — a series of falling meteors,
 * each giving gold, with a click bonus when all are caught.
 */
export type EventEffect = 'coins' | 'buff' | 'income' | 'shower';

export interface EventDef {
  id: EventKind;
  name: string;
  hint: string;
  effect: EventEffect;
  /** coins / shower: reward ≈ incomePerSec × coinsSeconds (but at least clickGold × minClickMult) */
  coinsSeconds?: number;
  minClickMult?: number;
  /** buff / income: temporary multiplier */
  buffMult?: number;
  buffSeconds?: number;
  /** shower: how many meteors fall and the reward for catching all of them */
  showerCount?: number;
  perfectBuffMult?: number;
  perfectBuffSeconds?: number;
  /** Relative spawn weight. */
  weight: number;
}

export type CatchBy = 'player' | 'companion';

export interface CatchResult {
  ok: boolean;
  kind: EventKind;
  gold?: number;
  buffMult?: number;
  buffSeconds?: number;
  /** True when the catch is a temporary income multiplier (golden vein). */
  incomeBuff?: boolean;
  /** Who caught the event: the player or the companion dragon. */
  by?: CatchBy;
}

export interface StageDef {
  id: string;
  name: string;
  epithet: string;
  threshold: number;
  lore: string;
  sceneName: string;
}

export interface BuildingDef {
  id: BuildingId;
  name: string;
  desc: string;
  baseCost: number;
  income: number;
  growth: number;
  unlock: string | null;
  sprite: BuildingId;
}

/** One-time bonuses granted by a skill tree node. */
export interface TreeEffect {
  clickAdd?: number;
  clickMult?: number;
  critChance?: number;
  critMultMult?: number;
  critGoldMult?: number;
  allMult?: number;
  allBonus?: number;
  incomeMult?: number;
  incomeBonus?: number;
  costMult?: number;
  /** Click also gives this fraction of income per second. */
  clickOfIncome?: number;
  /** Every 10th click is multiplied by this value. */
  clickEcho?: number;
  buildingMult?: Partial<Record<BuildingId, number>>;
  offlineRateAdd?: number;
  offlineCapAdd?: number;
  eventFreqMult?: number;
  eventRewardMult?: number;
  eventDurationMult?: number;
  /** Additive click multiplier (applied as 1 + sum of all such values). */
  clickMultAdd?: number;
  /** Additive crit multiplier (applied as 1 + sum). */
  critMultAdd?: number;
  /** Additive crit gold multiplier (applied as 1 + sum). */
  critGoldMultAdd?: number;
  /** Multiplier on the sum of all-bonus nodes (applied as 1 + sum). */
  allBonusMult?: number;
  /** Flat income per second added to the total, not per building. */
  incomeAdd?: number;
  /** Multiplier on the offline income rate. */
  offlineRateMult?: number;
  /** Added to the every-10th-click echo multiplier. */
  clickEchoAdd?: number;
}

export interface TreeNodeDef {
  id: string;
  name: string;
  desc: string;
  cost: number;
  branch: BranchId;
  tier: number;
  /** Sub-column inside a branch (0 = main spine). */
  lane: number;
  requires: string[];
  icon: IconName;
  unlock?: BuildingId;
  effect?: TreeEffect;
  /** How many times this node can be bought (1 = one-time purchase). */
  rungs?: number;
}

export interface EternalDef {
  id: EternalId;
  name: string;
  desc: string;
  baseCost: number;
  growth: number;
  maxLevel: number;
  icon: IconName;
  costUnit: string;
}

export type AchievementMetric =
  | 'clicks'
  | 'runClicks'
  | 'crits'
  | 'buildingsTotal'
  | 'building'
  | 'income'
  | 'stage'
  | 'treeNodes'
  | 'clawNodes'
  | 'wealthNodes'
  | 'hordeNodes'
  | 'prestige'
  | 'runGold'
  | 'allGold'
  | 'offline'
  | 'offlineClaims'
  | 'offlineGold'
  | 'unlockedBuildings'
  | 'eternalLevels'
  | 'eternalKinds'
  | 'totalStars'
  | 'eventsCaught'
  | 'eventBuffs'
  | 'eventGold'
  | 'companionLevel'
  | 'companionCaught'
  | 'rainDrops'
  | 'rainPerfect'
  | 'veinCaught'
  | 'whaleCaught'
  | 'offlineMaxSeconds'
  | 'playSeconds';

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  group: string;
  icon: IconName;
  metric: AchievementMetric;
  target: number;
  building?: BuildingId;
}

export interface GameState {
  version: number;
  gold: number;
  totalRunGold: number;
  totalGoldAllTime: number;
  runClicks: number;
  totalClicks: number;
  crits: number;
  buildings: Record<BuildingId, number>;
  nodes: Record<string, boolean>;
  stars: number;
  totalStars: number;
  prestigeCount: number;
  eternal: Record<EternalId, number>;
  achievements: Record<string, boolean>;
  tutorialDone: boolean;
  sound: boolean;
  offlineCollected: boolean;
  offlineClaims: number;
  offlineGoldTotal: number;
  eventsCaught: number;
  eventBuffs: number;
  eventGoldTotal: number;
  companionCaught: number;
  rainDrops: number;
  rainPerfect: number;
  veinCaught: number;
  whaleCaught: number;
  offlineMaxSeconds: number;
  maxStage: number;
  nodeRings: Record<string, number>;
  playSeconds: number;
  lastSeen: number;
}

export interface GameDerived {
  stageIndex: number;
  incomePerSec: number;
  unitIncome: Record<BuildingId, number>;
  baseClick: number;
  clickGold: number;
  clickMult: number;
  clickOfIncome: number;
  clickEcho: number;
  clickMultAdd: number;
  critMultAdd: number;
  critGoldMultAdd: number;
  allBonusMult: number;
  incomeAdd: number;
  offlineRateMult: number;
  clickEchoAdd: number;
  globalMult: number;
  buildingMult: number;
  critChance: number;
  critMult: number;
  critGoldMult: number;
  costFactor: number;
  legacyMult: number;
  legacyBonusPerPrestige: number;
  legacyMultNext: number;
  stageMult: number;
  achievementMult: number;
  eternalMult: number;
  offlineRate: number;
  offlineCapHours: number;
  starsOnPrestige: number;
  canPrestige: boolean;
  nodesOwned: number;
  clawNodes: number;
  wealthNodes: number;
  hordeNodes: number;
  eternalLevels: number;
  eternalKinds: number;
  buildingsTotal: number;
  unlocked: Record<BuildingId, boolean>;
  unlockedBuildings: number;
  achievementsUnlocked: number;
  startGold: number;
  treeCostFactor: number;
  eventFreqMult: number;
  eventRewardMult: number;
  eventDurationMult: number;
  clickBuffMult: number;
  incomeBuffMult: number;
  companionLevel: number;
  companionCatchChance: number;
}

export interface OfflineOffer {
  rawSeconds: number;
  countedSeconds: number;
  gold: number;
  rate: number;
  capHours: number;
  income: number;
  capped: boolean;
}

export type QuantityMode = '1' | '10' | 'max';

export interface BuyQuote {
  n: number;
  cost: number;
  unitCost: number;
}

export interface ActionResult {
  ok: boolean;
  reason?: string;
}

export interface ClickResult {
  amount: number;
  crit: boolean;
  echo?: boolean;
}

export type GameEvent =
  | { type: 'evolution'; from: number; to: number }
  | { type: 'achievement'; id: string }
  | { type: 'prestige'; stars: number }
  | { type: 'event-catch'; kind: EventKind; gold?: number; buffMult?: number; buffSeconds?: number; incomeBuff?: boolean; by?: CatchBy }
  | { type: 'event-buff-end' }
  | { type: 'income-buff-end' }
  | { type: 'shower-end'; caught: number; total: number; perfect: boolean; buffMult?: number; buffSeconds?: number }
  | { type: 'notice'; text: string; tone: 'good' | 'bad' | 'info' };
