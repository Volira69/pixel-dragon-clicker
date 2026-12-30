import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID } from '../data/achievements';
import { BUILDINGS, BUILDING_BY_ID, BUILDING_IDS } from '../data/buildings';
import {
  ACHIEVEMENT_BONUS,
  BASE_CRIT_CHANCE,
  BASE_CRIT_MULT,
  BASE_OFFLINE_CAP_HOURS,
  BASE_OFFLINE_RATE,
  CRIT_CHANCE_CAP,
  ETERNALS,
  ETERNAL_BY_ID,
  LEGACY_BONUS_PER_PRESTIGE,
  stashGold,
} from '../data/eternal';
import { EVENT_BY_ID } from '../data/events';
import { PRESTIGE_MIN_RUN_GOLD, STAGES, stageIndexForGold, stageMultiplier } from '../data/stages';
import { RUNG_GROWTH, TREE_NODES, TREE_NODE_BY_ID } from '../data/tree';
import type {
  ActionResult,
  AchievementDef,
  AchievementMetric,
  BuildingId,
  BuyQuote,
  CatchBy,
  CatchResult,
  ClickResult,
  EternalDef,
  EternalId,
  EventKind,
  GameDerived,
  GameEvent,
  GameState,
  OfflineOffer,
  QuantityMode,
  TreeNodeDef,
} from './types';

export const SAVE_KEY = 'zolotaya-lapa-save-v1';
export const SAVE_VERSION = 1;
export const AUTOSAVE_INTERVAL = 10;
const OFFLINE_MIN_SECONDS = 60;

/** Achievements on these metrics can unlock while the game just ticks. */
const TICK_METRICS: ReadonlySet<AchievementMetric> = new Set([
  'income',
  'runGold',
  'allGold',
  'playSeconds',
  'stage',
]);

function zeroBuildings(): Record<BuildingId, number> {
  return BUILDING_IDS.reduce(
    (acc, id) => {
      acc[id] = 0;
      return acc;
    },
    {} as Record<BuildingId, number>,
  );
}

function zeroEternals(): Record<EternalId, number> {
  return ETERNALS.reduce(
    (acc, e) => {
      acc[e.id] = 0;
      return acc;
    },
    {} as Record<EternalId, number>,
  );
}

export function createInitialState(sound = true): GameState {
  const nodes: Record<string, boolean> = {};
  for (const node of TREE_NODES) nodes[node.id] = node.id === 'root';
  return {
    version: SAVE_VERSION,
    gold: 0,
    totalRunGold: 0,
    totalGoldAllTime: 0,
    runClicks: 0,
    totalClicks: 0,
    crits: 0,
    buildings: zeroBuildings(),
    nodes,
    stars: 0,
    totalStars: 0,
    prestigeCount: 0,
    eternal: zeroEternals(),
    achievements: {},
    tutorialDone: false,
    sound,
    offlineCollected: false,
    offlineClaims: 0,
    offlineGoldTotal: 0,
    eventsCaught: 0,
    eventBuffs: 0,
    eventGoldTotal: 0,
    companionCaught: 0,
    rainDrops: 0,
    rainPerfect: 0,
    veinCaught: 0,
    whaleCaught: 0,
    offlineMaxSeconds: 0,
    maxStage: 0,
    nodeRings: {},
    playSeconds: 0,
    lastSeen: Date.now(),
  };
}

function finiteNonNegative(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function intNonNegative(value: unknown, fallback = 0): number {
  return Math.floor(finiteNonNegative(value, fallback));
}

export class GameEngine {
  state: GameState;
  derived!: GameDerived;
  offlineOffer: OfflineOffer | null = null;
  structRev = 0;
  lastSavedAt = 0;
  lastSaveOk = true;
  loadedFromSave = false;

  /** Active event bonus (temporary click multiplier). Not saved. */
  buffMult = 1;
  buffRemaining = 0;
  buffTotal = 0;
  buffKind: EventKind | null = null;

  /** Active golden-vein bonus (temporary income multiplier). Not saved. */
  incomeBuffMult = 1;
  incomeBuffRemaining = 0;
  incomeBuffTotal = 0;
  incomeBuffKind: EventKind | null = null;

  private autoSaveTimer = 0;
  private autoClickAccumulator = 0;
  private changeListeners = new Set<() => void>();
  private eventListeners = new Set<(event: GameEvent) => void>();

  constructor() {
    this.state = createInitialState(true);
    this.recompute();
  }

  // ── Events ──────────────────────────────────────────────────────────────
  onChange(listener: () => void): () => void {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  onEvent(listener: (event: GameEvent) => void): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.changeListeners) listener();
  }

  private emit(event: GameEvent): void {
    for (const listener of this.eventListeners) listener(event);
  }

  // ── Derived values ──────────────────────────────────────────────────────
  private recompute(): void {
    // A helper object for tests and for the UI: the companion contributes
    // 5% of all gold per level, so it is added after the normal multiplier
    // chain. Do not inline it into globalMult here (see note in README).
    const companionBonus = 1 + 0.05 * this.state.eternal.companion;
    const s = this.state;
    const has = (id: string): boolean => s.nodes[id] === true;
    const unlockedCount = ACHIEVEMENTS.reduce((n, a) => n + (s.achievements[a.id] ? 1 : 0), 0);

    // Aggregate every owned tree node once.
    let clickAddSum = 0;
    let clickMultProd = 1;
    let critChanceAdd = 0;
    let critMultProd = 1;
    let critGoldProd = 1;
    let allBonusSum = 0;
    let allMultProd = 1;
    let incomeBonusSum = 0;
    let incomeMultProd = 1;
    let costMultProd = 1;
    let clickOfIncome = 0;
    let clickEcho = 1;
    let clickEchoAdd = 0;
    let autoClickRate = 0;
    let offlineRateAdd = 0;
    let offlineCapAdd = 0;
    let eventFreqMult = 1;
    let eventRewardMult = 1;
    let eventDurationMult = 1;
    let clickMultAdd = 0;
    let critMultAdd = 0;
    let critGoldMultAdd = 0;
    let megaCritChance = 0;
    let megaCritMult = 1;
    let ultraCritChance = 0;
    let ultraCritMult = 1;
    let allBonusMult = 0;
    let incomeAdd = 0;
    let offlineRateMult = 1;
    const specific = zeroBuildings();
    for (const id of BUILDING_IDS) specific[id] = 1;

    let clawNodes = 0;
    let wealthNodes = 0;
    let hordeNodes = 0;
    let nodesOwned = 0;

    for (const node of TREE_NODES) {
      if (node.id === 'root' || !s.nodes[node.id]) continue;
      nodesOwned += 1;
      if (node.branch === 'claw') clawNodes += 1;
      else if (node.branch === 'wealth') wealthNodes += 1;
      else if (node.branch === 'horde') hordeNodes += 1;
      const e = node.effect;
      if (!e) continue;
      const rings = s.nodeRings[node.id] ?? 1;
      for (let r = 0; r < rings; r++) {
        if (e.clickAdd) clickAddSum += e.clickAdd;
        if (e.clickMult) clickMultProd *= e.clickMult;
        if (e.critChance) critChanceAdd += e.critChance;
        if (e.critMultMult) critMultProd *= e.critMultMult;
        if (e.critGoldMult) critGoldProd *= e.critGoldMult;
        if (e.allBonus) allBonusSum += e.allBonus;
        if (e.allMult) allMultProd *= e.allMult;
        if (e.incomeBonus) incomeBonusSum += e.incomeBonus;
        if (e.incomeMult) incomeMultProd *= e.incomeMult;
        if (e.costMult) costMultProd *= e.costMult;
        if (e.clickOfIncome) clickOfIncome += e.clickOfIncome;
        if (e.clickEcho) clickEcho = Math.max(clickEcho, e.clickEcho);
        if (e.offlineRateAdd) offlineRateAdd += e.offlineRateAdd;
        if (e.offlineCapAdd) offlineCapAdd += e.offlineCapAdd;
        if (e.eventFreqMult) eventFreqMult *= e.eventFreqMult;
        if (e.eventRewardMult) eventRewardMult *= e.eventRewardMult;
        if (e.eventDurationMult) eventDurationMult *= e.eventDurationMult;
        if (e.buildingMult) {
          for (const key of Object.keys(e.buildingMult) as BuildingId[]) {
            const mult = e.buildingMult[key];
            if (mult) specific[key] *= mult;
          }
        }
        if (e.clickMultAdd) clickMultAdd += e.clickMultAdd;
        if (e.critMultAdd) critMultAdd += e.critMultAdd;
        if (e.critGoldMultAdd) critGoldMultAdd += e.critGoldMultAdd;
        if (e.megaCritChance) megaCritChance += e.megaCritChance;
        if (e.megaCritMult) megaCritMult *= e.megaCritMult;
        if (e.ultraCritChance) ultraCritChance += e.ultraCritChance;
        if (e.ultraCritMult) ultraCritMult *= e.ultraCritMult;
        if (e.allBonusMult) allBonusMult += e.allBonusMult;
        if (e.incomeAdd) incomeAdd += e.incomeAdd;
        if (e.offlineRateMult) offlineRateMult *= e.offlineRateMult;
        if (e.clickEchoAdd) clickEchoAdd += e.clickEchoAdd;
        if (e.autoClick) autoClickRate += e.autoClick;
      }
    }

    const et = s.eternal;
    let eternalLevels = 0;
    let eternalKinds = 0;
    for (const def of ETERNALS) {
      const lvl = et[def.id];
      if (lvl > 0) {
        eternalLevels += lvl;
        eternalKinds += 1;
      }
    }

    const stageIndex = stageIndexForGold(s.totalRunGold);
    const legacyBonusPerPrestige = LEGACY_BONUS_PER_PRESTIGE + 0.05 * et.star_legacy;
    const legacyMult = 1 + legacyBonusPerPrestige * s.prestigeCount;
    const legacyMultNext = 1 + legacyBonusPerPrestige * (s.prestigeCount + 1);
    const eternalMult = 1 + 0.25 * et.golden_scale;
    const stageMult = stageMultiplier(stageIndex);
    const achievementMult = 1 + ACHIEVEMENT_BONUS * unlockedCount;

    const globalMult =
      legacyMult *
      eternalMult *
      stageMult *
      achievementMult *
      (1 + allBonusSum * (1 + allBonusMult)) * allMultProd * companionBonus;
    const buildingMult =
      globalMult * (1 + incomeBonusSum) * incomeMultProd * (1 + 0.15 * et.rich_vein);
    const clickMult = globalMult * clickMultProd * (1 + clickMultAdd) * (1 + 0.2 * et.sharp_claws);

    const baseClick = 1 + clickAddSum + et.strong_paw;
    const critChance = Math.min(
      CRIT_CHANCE_CAP,
      BASE_CRIT_CHANCE + critChanceAdd + et.dragon_luck * 0.02,
    );
    const critMult = BASE_CRIT_MULT * critMultProd * (1 + critMultAdd);
    const critGoldMult = critGoldProd * (1 + 0.15 * et.crit_fang) * (1 + critGoldMultAdd);
    const costFactor = Math.max(0.2, costMultProd * Math.pow(0.97, et.haggle));

    const unitIncome = {} as Record<BuildingId, number>;
    let incomePerSec = 0;
    let buildingsTotal = 0;
    for (const b of BUILDINGS) {
      const unit = b.income * buildingMult * specific[b.id];
      unitIncome[b.id] = unit;
      const count = s.buildings[b.id];
      incomePerSec += count * unit;
      buildingsTotal += count;
    }
    // Golden vein: temporary income multiplier for every building.
    incomePerSec *= this.incomeBuffMult;
    for (const id of BUILDING_IDS) unitIncome[id] *= this.incomeBuffMult;
    // Flat income added once, not multiplied by the vein.
    incomePerSec += incomeAdd;

    const unlocked = {} as Record<BuildingId, boolean>;
    let unlockedBuildings = 0;
    for (const b of BUILDINGS) {
      const ok = b.unlock === null || has(b.unlock);
      unlocked[b.id] = ok;
      if (ok) unlockedBuildings += 1;
    }

    const canPrestige = s.totalRunGold >= PRESTIGE_MIN_RUN_GOLD;
    const starBoost = 1 + 0.15 * et.star_magnet;
    const starsOnPrestige = canPrestige
      ? Math.max(1, Math.floor(10 * Math.cbrt(s.totalRunGold / PRESTIGE_MIN_RUN_GOLD) * starBoost))
      : 0;

    const offlineRate = Math.min(
      1,
      (BASE_OFFLINE_RATE + 0.1 * et.full_belly + offlineRateAdd) * offlineRateMult,
    );
    const offlineCapHours =
      BASE_OFFLINE_CAP_HOURS + 2 * et.full_belly + 2 * et.deep_dream + offlineCapAdd;

    const clickGold = (baseClick * clickMult + incomePerSec * clickOfIncome) * this.buffMult;

    this.derived = {
      stageIndex,
      incomePerSec,
      unitIncome,
      baseClick,
      clickGold,
      clickMult,
      clickOfIncome,
      clickEcho,
      globalMult,
      buildingMult,
      critChance,
      critMult,
      critGoldMult,
      costFactor,
      legacyMult,
      legacyBonusPerPrestige,
      legacyMultNext,
      stageMult,
      achievementMult,
      eternalMult,
      offlineRate,
      offlineCapHours,
      starsOnPrestige,
      canPrestige,
      nodesOwned,
      clawNodes,
      wealthNodes,
      hordeNodes,
      buildingsTotal,
      unlocked,
      unlockedBuildings,
      achievementsUnlocked: unlockedCount,
      eternalLevels,
      eternalKinds,
      startGold: stashGold(et.golden_stash),
      treeCostFactor: Math.pow(0.97, et.ancient_wisdom),
      eventFreqMult: eventFreqMult * (1 + 0.2 * et.eagle_ear),
      eventRewardMult: eventRewardMult * (1 + 0.2 * et.golden_bait),
      eventDurationMult: eventDurationMult * (1 + 0.15 * et.long_moment),
      clickBuffMult: this.buffMult,
      incomeBuffMult: this.incomeBuffMult,
      companionLevel: et.companion,
      companionCatchChance: Math.min(0.8, 0.08 * et.companion),
      clickMultAdd,
      critMultAdd,
      critGoldMultAdd,
      megaCritChance,
      megaCritMult,
      ultraCritChance,
      ultraCritMult,
      allBonusMult,
      incomeAdd,
      offlineRateMult,
      clickEchoAdd,
      autoClickRate,
    };
    this.derived.clickEcho = clickEcho + clickEchoAdd;
  }

  private achievementValue(def: AchievementDef): number {
    const s = this.state;
    const d = this.derived;
    switch (def.metric) {
      case 'clicks':
        return s.totalClicks;
      case 'runClicks':
        return s.runClicks;
      case 'crits':
        return s.crits;
      case 'buildingsTotal':
        return d.buildingsTotal;
      case 'building':
        return def.building ? s.buildings[def.building] : 0;
      case 'income':
        return d.incomePerSec;
      case 'stage':
        return d.stageIndex;
      case 'treeNodes':
        return d.nodesOwned;
      case 'clawNodes':
        return d.clawNodes;
      case 'wealthNodes':
        return d.wealthNodes;
      case 'hordeNodes':
        return d.hordeNodes;
      case 'prestige':
        return s.prestigeCount;
      case 'runGold':
        return s.totalRunGold;
      case 'allGold':
        return s.totalGoldAllTime;
      case 'offline':
        return s.offlineCollected ? 1 : 0;
      case 'offlineClaims':
        return s.offlineClaims;
      case 'offlineGold':
        return s.offlineGoldTotal;
      case 'unlockedBuildings':
        return d.unlockedBuildings;
      case 'eternalLevels':
        return d.eternalLevels;
      case 'eternalKinds':
        return d.eternalKinds;
      case 'totalStars':
        return s.totalStars;
      case 'eventsCaught':
        return s.eventsCaught;
      case 'eventBuffs':
        return s.eventBuffs;
      case 'eventGold':
        return s.eventGoldTotal;
      case 'companionLevel':
        return d.companionLevel;
      case 'companionCaught':
        return s.companionCaught;
      case 'rainDrops':
        return s.rainDrops;
      case 'rainPerfect':
        return s.rainPerfect;
      case 'veinCaught':
        return s.veinCaught;
      case 'whaleCaught':
        return s.whaleCaught;
      case 'offlineMaxSeconds':
        return s.offlineMaxSeconds;
      case 'playSeconds':
        return s.playSeconds;
    }
  }

  getAchievementProgress(def: AchievementDef): { current: number; target: number; done: boolean } {
    return {
      current: this.achievementValue(def),
      target: def.target,
      done: this.state.achievements[def.id] === true,
    };
  }

  /** Recompute derived stats, unlock achievements and fire evolution events. */
  private progress(emitEvents: boolean): boolean {
    const previousStage = this.derived.stageIndex;
    this.recompute();
    let structural = false;

    if (this.state.maxStage < this.derived.stageIndex) {
      this.state.maxStage = this.derived.stageIndex;
    }

    if (this.derived.stageIndex > previousStage) {
      structural = true;
      if (emitEvents) {
        for (let stage = previousStage + 1; stage <= this.derived.stageIndex; stage++) {
          this.emit({ type: 'evolution', from: stage - 1, to: stage });
        }
      }
    }

    const unlocked: string[] = [];
    for (let pass = 0; pass < 4; pass++) {
      let found = false;
      for (const ach of ACHIEVEMENTS) {
        if (this.state.achievements[ach.id]) continue;
        if (this.achievementValue(ach) >= ach.target) {
          this.state.achievements[ach.id] = true;
          unlocked.push(ach.id);
          found = true;
        }
      }
      if (!found) break;
      this.recompute();
    }

    if (unlocked.length > 0) {
      structural = true;
      if (emitEvents) {
        for (const id of unlocked) this.emit({ type: 'achievement', id });
      }
    }
    if (structural) this.structRev++;
    return structural;
  }

  // ── Save / load ─────────────────────────────────────────────────────────
  private sanitizeLoaded(parsed: Partial<GameState>): GameState {
    const fresh = createInitialState(parsed.sound !== false);
    const rawNodes = (parsed.nodes ?? {}) as Record<string, unknown>;
    const nodes: Record<string, boolean> = {};
    for (const node of TREE_NODES) nodes[node.id] = node.id === 'root' ? true : rawNodes[node.id] === true;

    const rawNodeRings = (parsed.nodeRings ?? {}) as Record<string, unknown>;
    const nodeRings: Record<string, number> = {};
    for (const node of TREE_NODES) {
      if (node.id === 'root') { nodeRings[node.id] = 0; continue; }
      if (nodes[node.id]) {
        if (node.rungs && node.rungs > 1) {
          nodeRings[node.id] = Math.min(
            Math.max(1, intNonNegative(rawNodeRings[node.id], 1)),
            node.rungs,
          );
        } else {
          nodeRings[node.id] = 1;
        }
      } else {
        nodeRings[node.id] = 0;
      }
    }

    const buildings = zeroBuildings();
    const rawBuildings = (parsed.buildings ?? {}) as Record<string, unknown>;
    for (const id of BUILDING_IDS) buildings[id] = Math.min(1_000_000_000, intNonNegative(rawBuildings[id], 0));

    // Migration for saves made before buildings were gated by the tree:
    // owning a building implies its unlock node (and the chain above it).
    for (const b of BUILDINGS) {
      if (buildings[b.id] <= 0 || !b.unlock) continue;
      let nodeId: string | undefined = b.unlock;
      let guard = 0;
      while (nodeId && nodeId !== 'root' && guard++ < 64) {
        if (nodes[nodeId]) break;
        nodes[nodeId] = true;
        nodeId = TREE_NODE_BY_ID[nodeId]?.requires[0];
      }
    }

    const eternal = zeroEternals();
    const rawEternal = (parsed.eternal ?? {}) as Record<string, unknown>;
    for (const e of ETERNALS) eternal[e.id] = Math.min(e.maxLevel, intNonNegative(rawEternal[e.id], 0));

    const achievements: Record<string, boolean> = {};
    const rawAch = (parsed.achievements ?? {}) as Record<string, unknown>;
    for (const a of ACHIEVEMENTS) if (rawAch[a.id] === true) achievements[a.id] = true;

    return {
      ...fresh,
      gold: finiteNonNegative(parsed.gold, 0),
      totalRunGold: finiteNonNegative(parsed.totalRunGold, 0),
      totalGoldAllTime: finiteNonNegative(parsed.totalGoldAllTime, 0),
      runClicks: intNonNegative(parsed.runClicks, 0),
      totalClicks: intNonNegative(parsed.totalClicks, 0),
      crits: intNonNegative(parsed.crits, 0),
      buildings,
      nodes,
      stars: intNonNegative(parsed.stars, 0),
      totalStars: intNonNegative(parsed.totalStars, 0),
      prestigeCount: intNonNegative(parsed.prestigeCount, 0),
      eternal,
      achievements,
      tutorialDone: parsed.tutorialDone === true,
      sound: parsed.sound !== false,
      offlineCollected: parsed.offlineCollected === true,
      offlineClaims: intNonNegative(parsed.offlineClaims, 0),
      offlineGoldTotal: finiteNonNegative(parsed.offlineGoldTotal, 0),
      eventsCaught: intNonNegative(parsed.eventsCaught, 0),
      eventBuffs: intNonNegative(parsed.eventBuffs, 0),
      eventGoldTotal: finiteNonNegative(parsed.eventGoldTotal, 0),
      companionCaught: intNonNegative(parsed.companionCaught, 0),
      rainDrops: intNonNegative(parsed.rainDrops, 0),
      rainPerfect: intNonNegative(parsed.rainPerfect, 0),
      veinCaught: intNonNegative(parsed.veinCaught, 0),
      whaleCaught: intNonNegative(parsed.whaleCaught, 0),
      offlineMaxSeconds: finiteNonNegative(parsed.offlineMaxSeconds, 0),
      maxStage: intNonNegative(parsed.maxStage, 0),
      nodeRings,
      playSeconds: finiteNonNegative(parsed.playSeconds, 0),
      lastSeen: finiteNonNegative(parsed.lastSeen, Date.now()),
    };
  }

  /** Load a save. Returns true when a valid save was found. */
  load(): boolean {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(SAVE_KEY);
    } catch {
      this.loadedFromSave = false;
      return false;
    }
    if (!raw) {
      this.loadedFromSave = false;
      return false;
    }
    try {
      const parsed = JSON.parse(raw) as Partial<GameState>;
      if (!parsed || typeof parsed !== 'object' || parsed.version !== SAVE_VERSION) {
        this.loadedFromSave = false;
        return false;
      }
      const savedLastSeen = finiteNonNegative(parsed.lastSeen, Date.now());
      this.state = this.sanitizeLoaded(parsed);
      this.recompute();

      const now = Date.now();
      const rawSeconds = Math.max(0, (now - savedLastSeen) / 1000);
      const capSeconds = this.derived.offlineCapHours * 3600;
      const countedSeconds = Math.min(rawSeconds, capSeconds);
      const gold = Math.floor(this.derived.incomePerSec * countedSeconds * this.derived.offlineRate);
      if (rawSeconds >= OFFLINE_MIN_SECONDS && gold >= 1) {
        this.offlineOffer = {
          rawSeconds,
          countedSeconds,
          gold,
          rate: this.derived.offlineRate,
          capHours: this.derived.offlineCapHours,
          income: this.derived.incomePerSec,
          capped: rawSeconds > capSeconds,
        };
      }
      this.state.lastSeen = now;
      this.progress(false);
      this.loadedFromSave = true;
      // Persist the new lastSeen immediately so the same absence cannot be
      // claimed twice if the player reloads before pressing the button.
      this.saveNow(true);
      return true;
    } catch {
      this.loadedFromSave = false;
      return false;
    }
  }

  saveNow(silent = false): boolean {
    if (this.offlineOffer) {
      // Do not move lastSeen while an offline reward is still unclaimed.
    } else {
      this.state.lastSeen = Date.now();
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
      this.lastSavedAt = Date.now();
      this.lastSaveOk = true;
      this.autoSaveTimer = 0;
      if (!silent) this.notify();
      return true;
    } catch {
      this.lastSaveOk = false;
      if (!silent) this.notify();
      return false;
    }
  }

  // ── Main loop ───────────────────────────────────────────────────────────
  tick(dt: number): void {
    if (this.offlineOffer) return;
    const step = Math.min(Math.max(dt, 0), 0.5);
    const income = this.derived.incomePerSec;
    const before = this.derived.stageIndex;
    if (income > 0) {
      const gain = income * step;
      this.state.gold += gain;
      this.state.totalRunGold += gain;
      this.state.totalGoldAllTime += gain;
    }
    this.state.playSeconds += step;

    // Automatic clicks generated by the dragon tree.
    const autoRate = this.derived.autoClickRate;
    if (autoRate > 0) {
      this.autoClickAccumulator += autoRate * step;
      let guard = 0;
      while (this.autoClickAccumulator >= 1 && guard < 20) {
        this.autoClickAccumulator -= 1;
        const res = this.clickDragon();
        this.emit({ type: 'auto-click', amount: res.amount, crit: res.crit, echo: res.echo, critTier: res.critTier });
        guard += 1;
      }
    }

    let buffChanged = false;
    if (this.buffRemaining > 0) {
      this.buffRemaining = Math.max(0, this.buffRemaining - step);
      if (this.buffRemaining <= 0) {
        this.buffMult = 1;
        this.buffTotal = 0;
        const ended = this.buffKind;
        this.buffKind = null;
        this.recompute();
        this.emit({ type: 'event-buff-end' });
        buffChanged = ended !== null;
      }
    }

    if (this.incomeBuffRemaining > 0) {
      this.incomeBuffRemaining = Math.max(0, this.incomeBuffRemaining - step);
      if (this.incomeBuffRemaining <= 0) {
        this.incomeBuffMult = 1;
        this.incomeBuffTotal = 0;
        this.incomeBuffKind = null;
        this.recompute();
        this.emit({ type: 'income-buff-end' });
        buffChanged = true;
      }
    }

    // Income grows every frame, so evolution and income achievements can fire
    // without any direct player action.
    const stageWillChange = stageIndexForGold(this.state.totalRunGold) !== before;
    this.recompute();
    if (stageWillChange) {
      if (this.state.maxStage < this.derived.stageIndex) {
        this.state.maxStage = this.derived.stageIndex;
      }
      if (this.derived.stageIndex > before) {
        for (let stage = before + 1; stage <= this.derived.stageIndex; stage++) {
          this.emit({ type: 'evolution', from: stage - 1, to: stage });
        }
      }
      this.structRev++;
      this.unlockAchievementsAfterTick();
      this.notify();
    } else if (this.tickAchievementMayUnlock()) {
      this.unlockAchievementsAfterTick();
      this.notify();
    } else if (buffChanged) {
      this.notify();
    }

    this.autoSaveTimer += step;
    if (this.autoSaveTimer >= AUTOSAVE_INTERVAL) {
      this.autoSaveTimer = 0;
      this.saveNow(true);
    }
  }

  private tickAchievementMayUnlock(): boolean {
    for (const a of ACHIEVEMENTS) {
      if (this.state.achievements[a.id]) continue;
      if (TICK_METRICS.has(a.metric) && this.achievementValue(a) >= a.target) return true;
    }
    return false;
  }

  private unlockAchievementsAfterTick(): void {
    const unlocked: string[] = [];
    for (let pass = 0; pass < 4; pass++) {
      let found = false;
      for (const a of ACHIEVEMENTS) {
        if (this.state.achievements[a.id]) continue;
        if (this.achievementValue(a) >= a.target) {
          this.state.achievements[a.id] = true;
          unlocked.push(a.id);
          found = true;
        }
      }
      if (!found) break;
      this.recompute();
    }
    if (unlocked.length > 0) {
      this.structRev++;
      for (const id of unlocked) this.emit({ type: 'achievement', id });
    }
  }

  // ── Clicking ────────────────────────────────────────────────────────────
  clickDragon(): ClickResult {
    const d = this.derived;
    const crit = Math.random() < d.critChance;
    let critTier = 1;
    if (crit) {
      if (Math.random() < d.megaCritChance) {
        critTier *= d.megaCritMult;
        if (Math.random() < d.ultraCritChance) {
          critTier *= d.ultraCritMult;
        }
      }
    }
    const echo = d.clickEcho > 1 && (this.state.runClicks + 1) % 10 === 0;
    // Crits and echo multiply the claw part only; the "share of income" part
    // stays steady so clicking remains a pleasant bonus, not a replacement for
    // buildings.
    const clawPart = d.baseClick * d.clickMult * d.clickBuffMult * (crit ? d.critMult * d.critGoldMult * critTier : 1);
    const incomePart = d.incomePerSec * d.clickOfIncome * d.clickBuffMult;
    let amount = clawPart + incomePart;
    if (echo) amount *= d.clickEcho;
    const rounded = Math.max(1, Math.round(amount));
    this.state.gold += rounded;
    this.state.totalRunGold += rounded;
    this.state.totalGoldAllTime += rounded;
    this.state.runClicks += 1;
    this.state.totalClicks += 1;
    if (crit) this.state.crits += 1;

    const structural = this.progress(true);
    if (structural) this.notify();
    return { amount: rounded, crit, echo, critTier: crit ? critTier : 1 };
  }

  // ── Background events ───────────────────────────────────────────────────
  /** Public handler called by the scene when the player or companion catches an event. */
  catchEvent(kind: EventKind, by: CatchBy = 'player'): CatchResult {
    if (this.offlineOffer) return { ok: false, kind };
    const def = EVENT_BY_ID[kind];
    if (!def) return { ok: false, kind };
    const d = this.derived;
    this.state.eventsCaught += 1;
    if (by === 'companion') this.state.companionCaught += 1;

    if (def.effect === 'coins' || def.effect === 'shower') {
      if (def.effect === 'shower') this.state.rainDrops += 1;
      if (def.id === 'whale') this.state.whaleCaught += 1;
      const incomePart = d.incomePerSec * (def.coinsSeconds ?? 30);
      const clickPart = d.clickGold * (def.minClickMult ?? 10);
      const gold = Math.max(1, Math.round(Math.max(incomePart, clickPart, 25) * d.eventRewardMult));
      this.state.gold += gold;
      this.state.totalRunGold += gold;
      this.state.totalGoldAllTime += gold;
      this.state.eventGoldTotal += gold;
      this.emit({ type: 'event-catch', kind, gold, by });
      this.progress(true);
      this.notify();
      return { ok: true, kind, gold, by };
    }

    const buffMult = def.buffMult ?? 2;
    const buffSeconds = (def.buffSeconds ?? 30) * d.eventDurationMult;

    if (def.effect === 'income') {
      this.state.veinCaught += 1;
      this.startIncomeBuff(kind, buffMult, buffSeconds);
      this.emit({ type: 'event-catch', kind, buffMult, buffSeconds, incomeBuff: true, by });
      this.progress(true);
      this.notify();
      return { ok: true, kind, buffMult, buffSeconds, incomeBuff: true, by };
    }

    this.startBuff(kind, buffMult, buffSeconds);
    this.emit({ type: 'event-catch', kind, buffMult, buffSeconds, by });
    this.progress(true);
    this.notify();
    return { ok: true, kind, buffMult, buffSeconds, by };
  }

  /**
   * Called by the scene when a meteor shower is over. Catching every meteor
   * gives a temporary click bonus.
   */
  finishShower(caught: number, total: number): { perfect: boolean; buffMult?: number; buffSeconds?: number } {
    if (this.offlineOffer) return { perfect: false };
    const def = EVENT_BY_ID.rain;
    const perfect = total > 0 && caught >= total;
    if (!perfect) {
      this.emit({ type: 'shower-end', caught, total, perfect: false });
      this.progress(true);
      this.notify();
      return { perfect: false };
    }
    const buffMult = def.perfectBuffMult ?? 2;
    const buffSeconds = (def.perfectBuffSeconds ?? 20) * this.derived.eventDurationMult;
    this.state.rainPerfect += 1;
    this.startBuff('rain', buffMult, buffSeconds);
    this.emit({ type: 'shower-end', caught, total, perfect: true, buffMult, buffSeconds });
    this.progress(true);
    this.notify();
    return { perfect: true, buffMult, buffSeconds };
  }

  private startBuff(kind: EventKind, mult: number, seconds: number): void {
    // Stack click-boost bonuses: multipliers and durations add up.
    const addMult = Math.max(0, mult - 1);
    if (this.buffRemaining > 0) {
      this.buffMult = Math.max(1, this.buffMult + addMult);
      this.buffRemaining += seconds;
      this.buffTotal = this.buffRemaining;
    } else {
      this.buffMult = mult;
      this.buffRemaining = seconds;
      this.buffTotal = seconds;
    }
    this.buffKind = kind;
    this.state.eventBuffs += 1;
    this.recompute();
  }

  private startIncomeBuff(kind: EventKind, mult: number, seconds: number): void {
    this.incomeBuffKind = kind;
    this.incomeBuffMult = mult;
    this.incomeBuffRemaining = seconds;
    this.incomeBuffTotal = seconds;
    this.recompute();
  }

  // ── Buildings ───────────────────────────────────────────────────────────
  private buildingCostFor(id: BuildingId, n: number, owned = this.state.buildings[id]): number {
    const b = BUILDING_BY_ID[id];
    const r = b.growth;
    const base = b.baseCost * this.derived.costFactor;
    return Math.ceil(base * Math.pow(r, owned) * ((Math.pow(r, n) - 1) / (r - 1)) - 1e-7);
  }

  getQuote(id: BuildingId, mode: QuantityMode): BuyQuote {
    const b = BUILDING_BY_ID[id];
    const owned = this.state.buildings[id];
    const unitCost = this.buildingCostFor(id, 1, owned);
    if (mode === '1') return { n: 1, cost: unitCost, unitCost };
    if (mode === '10') return { n: 10, cost: this.buildingCostFor(id, 10, owned), unitCost };

    // MAX: how many units can be bought with the current gold?
    if (this.state.gold < unitCost) return { n: 0, cost: unitCost, unitCost };
    const r = b.growth;
    const base = b.baseCost * this.derived.costFactor * Math.pow(r, owned);
    let n = Math.floor(Math.log(1 + (this.state.gold * (r - 1)) / base) / Math.log(r));
    n = Math.max(0, Math.min(1_000_000, n));
    while (n > 0 && this.buildingCostFor(id, n, owned) > this.state.gold) n--;
    while (n < 1_000_000 && this.buildingCostFor(id, n + 1, owned) <= this.state.gold) n++;
    if (n <= 0) return { n: 0, cost: unitCost, unitCost };
    return { n, cost: this.buildingCostFor(id, n, owned), unitCost };
  }

  buyBuilding(id: BuildingId, mode: QuantityMode): ActionResult & { n?: number } {
    if (!this.derived.unlocked[id]) {
      const node = BUILDING_BY_ID[id].unlock;
      const nodeName = node ? TREE_NODE_BY_ID[node]?.name : '';
      return { ok: false, reason: `Постройка закрыта. Откройте узел «${nodeName ?? 'Древо'}».` };
    }
    const q = this.getQuote(id, mode);
    if (q.n <= 0 || q.cost > this.state.gold + 1e-6) {
      return { ok: false, reason: 'Не хватает золота. Придётся ещё пощекотать дракона.' };
    }
    this.state.gold = Math.max(0, this.state.gold - q.cost);
    this.state.buildings[id] += q.n;
    this.progress(true);
    this.structRev++;
    this.notify();
    return { ok: true, n: q.n };
  }

  // ── Skill tree ──────────────────────────────────────────────────────────
  isNodeOwned(id: string): boolean {
    return this.state.nodes[id] === true && (id === 'root' || TREE_NODE_BY_ID[id] !== undefined);
  }

  hasNode(id: string): boolean {
    return this.state.nodes[id] === true;
  }

  /** Node price including all discounts (eternal «Мудрость веков»). */
  getNodeCost(nodeOrId: string | TreeNodeDef): number {
    const node = typeof nodeOrId === 'string' ? TREE_NODE_BY_ID[nodeOrId] : nodeOrId;
    if (!node) return 0;
    const rings = this.state.nodeRings[node.id] ?? 0;
    const nextRung = rings + 1;
    const rungCost = node.cost * Math.pow(RUNG_GROWTH, nextRung - 1);
    return Math.ceil(rungCost * this.derived.treeCostFactor - 1e-9);
  }

  canBuyNode(id: string): boolean {
    if (id === 'root') return false;
    const node = TREE_NODE_BY_ID[id];
    if (!node) return false;
    if (!node.requires.every((req) => this.state.nodes[req])) return false;
    const rungs = node.rungs ?? 1;
    if (rungs <= 1) return !this.state.nodes[id];
    const rings = this.state.nodeRings[id] ?? 0;
    if (rings === 0) return !this.state.nodes[id];
    return this.state.nodes[id] && rings < rungs;
  }

  buyNode(id: string): ActionResult {
    if (id === 'root') return { ok: false, reason: 'Основа уже с вами.' };
    const node = TREE_NODE_BY_ID[id];
    if (!node) return { ok: false, reason: 'Такого узла нет.' };
    if (!node.requires.every((req) => this.state.nodes[req])) {
      const missing = node.requires.find((req) => !this.state.nodes[req]);
      const missingName = missing ? TREE_NODE_BY_ID[missing]?.name : '';
      return { ok: false, reason: `Сначала откройте узел «${missingName ?? 'предыдущий'}».` };
    }
    const rungs = node.rungs ?? 1;
    const currentRings = this.state.nodeRings[id] ?? 0;
    if (currentRings >= rungs) return { ok: false, reason: 'Этот узел уже полностью прокачан.' };
    const cost = this.getNodeCost(node);
    if (this.state.gold + 1e-6 < cost) {
      return { ok: false, reason: 'Не хватает золота на этот узел.' };
    }
    this.state.gold = Math.max(0, this.state.gold - cost);
    this.state.nodes[id] = true;
    this.state.nodeRings[id] = currentRings + 1;
    this.progress(true);
    this.structRev++;
    this.notify();
    return { ok: true };
  }

  // ── Prestige and eternal upgrades ───────────────────────────────────────
  getEternalCost(def: EternalDef, level = this.state.eternal[def.id]): number {
    return Math.ceil(def.baseCost * Math.pow(def.growth, level) - 1e-9);
  }

  buyEternal(id: EternalId): ActionResult {
    const def = ETERNAL_BY_ID[id];
    if (!def) return { ok: false, reason: 'Неизвестное улучшение.' };
    const level = this.state.eternal[id];
    if (level >= def.maxLevel) return { ok: false, reason: 'Уже максимальный уровень.' };
    const cost = this.getEternalCost(def, level);
    if (this.state.stars < cost) return { ok: false, reason: 'Не хватает звёзд. Переродитесь, чтобы получить ещё.' };
    this.state.stars -= cost;
    this.state.eternal[id] = level + 1;
    this.progress(true);
    this.structRev++;
    this.notify();
    return { ok: true };
  }

  prestige(): ActionResult {
    if (!this.derived.canPrestige) {
      return { ok: false, reason: 'Для перерождения нужно заработать 1M золота за этот забег.' };
    }
    const gained = this.derived.starsOnPrestige;
    if (gained <= 0) return { ok: false, reason: 'Перерождение пока не даст звёзд.' };

    const s = this.state;
    const startGold = this.derived.startGold;
    s.stars += gained;
    s.totalStars += gained;
    s.prestigeCount += 1;
    s.gold = startGold;
    s.totalRunGold = 0;
    s.runClicks = 0;
    s.buildings = zeroBuildings();
    const fresh = createInitialState(s.sound);
    s.nodes = fresh.nodes;
    this.buffMult = 1;
    this.buffRemaining = 0;
    this.buffTotal = 0;
    this.buffKind = null;
    this.incomeBuffMult = 1;
    this.incomeBuffRemaining = 0;
    this.incomeBuffTotal = 0;
    this.incomeBuffKind = null;

    this.recompute();
    this.emit({ type: 'prestige', stars: gained });
    this.progress(true);
    this.structRev++;
    this.saveNow(true);
    this.notify();
    return { ok: true };
  }

  // ── Offline, tutorial, reset, settings ──────────────────────────────────
  claimOffline(): ActionResult {
    const offer = this.offlineOffer;
    if (!offer) return { ok: false, reason: 'Оффлайн-награды нет.' };
    this.offlineOffer = null;
    this.state.gold += offer.gold;
    this.state.totalRunGold += offer.gold;
    this.state.totalGoldAllTime += offer.gold;
    this.state.offlineCollected = true;
    this.state.offlineClaims += 1;
    this.state.offlineGoldTotal += offer.gold;
    if (offer.rawSeconds > this.state.offlineMaxSeconds) this.state.offlineMaxSeconds = offer.rawSeconds;
    this.state.lastSeen = Date.now();
    this.progress(true);
    this.structRev++;
    this.saveNow(true);
    this.notify();
    return { ok: true };
  }

  /**
   * Dynamic tutorial step:
   * 0 click, 1 open the tree and buy «Тёплый уголок», 2 buy the nest in the
   * shop, 3 free play, -1 done.
   */
  tutorialStep(): number {
    if (this.state.tutorialDone) return -1;
    if (this.state.totalClicks === 0) return 0;
    if (!this.state.nodes.horde_1) return 1;
    if (this.state.buildings.nest === 0) return 2;
    return 3;
  }

  completeTutorial(): void {
    this.state.tutorialDone = true;
    this.saveNow(true);
    this.notify();
  }

  setSound(enabled: boolean): void {
    this.state.sound = enabled;
    this.saveNow(true);
    this.notify();
  }

  resetGame(): void {
    const sound = this.state.sound;
    this.state = createInitialState(sound);
    this.offlineOffer = null;
    this.autoSaveTimer = 0;
    this.buffMult = 1;
    this.buffRemaining = 0;
    this.buffTotal = 0;
    this.buffKind = null;
    this.incomeBuffMult = 1;
    this.incomeBuffRemaining = 0;
    this.incomeBuffTotal = 0;
    this.incomeBuffKind = null;
    this.recompute();
    this.structRev++;
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore unavailable storage
    }
    this.saveNow(true);
    this.notify();
  }

  // ── Developer-friendly helpers for UI labels ────────────────────────────
  getStage() {
    return STAGES[this.derived.stageIndex];
  }

  getNextStage() {
    return STAGES[this.derived.stageIndex + 1] ?? null;
  }

  getAchievementName(id: string): string {
    return ACHIEVEMENT_BY_ID[id]?.name ?? 'Награда';
  }
}
