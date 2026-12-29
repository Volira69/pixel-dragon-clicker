export type BuildingId =
  | 'nest'
  | 'gnomes'
  | 'forge'
  | 'alchemy'
  | 'airship'
  | 'volcano'
  | 'tax'
  | 'moon';

export type BranchId = 'root' | 'claw' | 'wealth' | 'horde';

export type EternalId =
  | 'golden_scale'
  | 'strong_paw'
  | 'dragon_luck'
  | 'full_belly'
  | 'star_magnet';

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
  | `building:${BuildingId}`;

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

export interface TreeNodeDef {
  id: string;
  name: string;
  desc: string;
  cost: number;
  branch: BranchId;
  tier: number;
  requires: string[];
  icon: IconName;
  unlock?: BuildingId;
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
  | 'crits'
  | 'nestCount'
  | 'buildingsTotal'
  | 'income'
  | 'stage'
  | 'treeNodes'
  | 'prestige'
  | 'runGold'
  | 'offline'
  | 'unlockedBuildings';

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: IconName;
  metric: AchievementMetric;
  target: number;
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
  globalMult: number;
  buildingMult: number;
  critChance: number;
  critMult: number;
  costFactor: number;
  legacyMult: number;
  stageMult: number;
  achievementMult: number;
  eternalMult: number;
  offlineRate: number;
  offlineCapHours: number;
  starsOnPrestige: number;
  canPrestige: boolean;
  nodesOwned: number;
  buildingsTotal: number;
  unlocked: Record<BuildingId, boolean>;
  unlockedBuildings: number;
  achievementsUnlocked: number;
}

export interface OfflineOffer {
  rawSeconds: number;
  countedSeconds: number;
  gold: number;
  rate: number;
  capHours: number;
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
}

export type GameEvent =
  | { type: 'evolution'; from: number; to: number }
  | { type: 'achievement'; id: string }
  | { type: 'prestige'; stars: number }
  | { type: 'notice'; text: string; tone: 'good' | 'bad' | 'info' };
