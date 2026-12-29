import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID } from '../data/achievements';
import { BUILDINGS, BUILDING_BY_ID, BUILDING_IDS } from '../data/buildings';
import {
  ACHIEVEMENT_BONUS,
  BASE_OFFLINE_CAP_HOURS,
  BASE_OFFLINE_RATE,
  ETERNALS,
  ETERNAL_BY_ID,
  LEGACY_BONUS_PER_PRESTIGE,
} from '../data/eternal';
import { PRESTIGE_MIN_RUN_GOLD, STAGES, stageIndexForGold, stageMultiplier } from '../data/stages';
import { TREE_NODES, TREE_NODE_BY_ID } from '../data/tree';
import type {
  ActionResult,
  AchievementDef,
  AchievementMetric,
  BuildingId,
  BuyQuote,
  ClickResult,
  EternalDef,
  EternalId,
  GameDerived,
  GameEvent,
  GameState,
  OfflineOffer,
  QuantityMode,
} from './types';

export const SAVE_KEY = 'zolotaya-lapa-save-v1';
export const SAVE_VERSION = 1;
export const AUTOSAVE_INTERVAL = 10;
const OFFLINE_MIN_SECONDS = 60;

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
  private autoSaveTimer = 0;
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
    const s = this.state;
    const has = (id: string): boolean => s.nodes[id] === true;
    const unlockedCount = ACHIEVEMENTS.reduce((n, a) => n + (s.achievements[a.id] ? 1 : 0), 0);
    const stageIndex = stageIndexForGold(s.totalRunGold);
    const legacyMult = 1 + LEGACY_BONUS_PER_PRESTIGE * s.prestigeCount;
    const eternalMult = 1 + 0.25 * s.eternal.golden_scale;
    const stageMult = stageMultiplier(stageIndex);
    const achievementMult = 1 + ACHIEVEMENT_BONUS * unlockedCount;

    const globalMult =
      legacyMult *
      eternalMult *
      stageMult *
      achievementMult *
      (has('wealth_1') ? 1.25 : 1) *
      (has('wealth_5') ? 2 : 1) *
      (has('wealth_6') ? 3 : 1);
    const buildingMult = globalMult * (has('wealth_3') ? 1.75 : 1) * (has('wealth_4') ? 2 : 1);
    const clickMult = globalMult * (has('claw_2') ? 2 : 1) * (has('claw_5') ? 3 : 1) * (has('claw_6') ? 3 : 1);

    const baseClick = 1 + (has('claw_1') ? 1 : 0) + s.eternal.strong_paw;
    const critChance = Math.min(0.8, 0.05 + (has('claw_3') ? 0.1 : 0) + (has('claw_4') ? 0.1 : 0) + s.eternal.dragon_luck * 0.02);
    const critMult = has('claw_4') ? 10 : 5;

    const unitIncome = {} as Record<BuildingId, number>;
    let incomePerSec = 0;
    let buildingsTotal = 0;
    for (const b of BUILDINGS) {
      const special = b.id === 'nest' && has('horde_1') ? 2 : 1;
      const unit = b.income * buildingMult * special;
      unitIncome[b.id] = unit;
      const count = s.buildings[b.id];
      incomePerSec += count * unit;
      buildingsTotal += count;
    }

    const unlocked = {} as Record<BuildingId, boolean>;
    let unlockedBuildings = 0;
    for (const b of BUILDINGS) {
      const ok = b.unlock === null || has(b.unlock);
      unlocked[b.id] = ok;
      if (ok) unlockedBuildings++;
    }

    const nodesOwned = TREE_NODES.reduce((n, node) => (node.id !== 'root' && has(node.id) ? n + 1 : n), 0);
    const canPrestige = s.totalRunGold >= PRESTIGE_MIN_RUN_GOLD;
    const starBoost = 1 + 0.15 * s.eternal.star_magnet;
    const starsOnPrestige = canPrestige
      ? Math.max(1, Math.floor(10 * Math.cbrt(s.totalRunGold / PRESTIGE_MIN_RUN_GOLD) * starBoost))
      : 0;

    this.derived = {
      stageIndex,
      incomePerSec,
      unitIncome,
      baseClick,
      clickGold: baseClick * clickMult,
      clickMult,
      globalMult,
      buildingMult,
      critChance,
      critMult,
      costFactor: has('wealth_2') ? 0.9 : 1,
      legacyMult,
      stageMult,
      achievementMult,
      eternalMult,
      offlineRate: Math.min(1, BASE_OFFLINE_RATE + 0.1 * s.eternal.full_belly),
      offlineCapHours: BASE_OFFLINE_CAP_HOURS + 2 * s.eternal.full_belly,
      starsOnPrestige,
      canPrestige,
      nodesOwned,
      buildingsTotal,
      unlocked,
      unlockedBuildings,
      achievementsUnlocked: unlockedCount,
    };
  }

  private achievementValue(metric: AchievementMetric): number {
    const s = this.state;
    switch (metric) {
      case 'clicks':
        return s.totalClicks;
      case 'crits':
        return s.crits;
      case 'nestCount':
        return s.buildings.nest;
      case 'buildingsTotal':
        return this.derived.buildingsTotal;
      case 'income':
        return this.derived.incomePerSec;
      case 'stage':
        return this.derived.stageIndex;
      case 'treeNodes':
        return this.derived.nodesOwned;
      case 'prestige':
        return s.prestigeCount;
      case 'runGold':
        return s.totalRunGold;
      case 'offline':
        return s.offlineCollected ? 1 : 0;
      case 'unlockedBuildings':
        return this.derived.unlockedBuildings;
    }
  }

  getAchievementProgress(def: AchievementDef): { current: number; target: number; done: boolean } {
    return {
      current: this.achievementValue(def.metric),
      target: def.target,
      done: this.state.achievements[def.id] === true,
    };
  }

  /** Recompute derived stats, unlock achievements and fire evolution events. */
  private progress(emitEvents: boolean): boolean {
    const previousStage = this.derived.stageIndex;
    this.recompute();
    let structural = false;

    if (this.derived.stageIndex > previousStage) {
      structural = true;
      if (emitEvents) {
        for (let stage = previousStage + 1; stage <= this.derived.stageIndex; stage++) {
          this.emit({ type: 'evolution', from: stage - 1, to: stage });
        }
      }
    }

    const unlocked: string[] = [];
    for (let pass = 0; pass < 3; pass++) {
      let found = false;
      for (const ach of ACHIEVEMENTS) {
        if (this.state.achievements[ach.id]) continue;
        if (this.achievementValue(ach.metric) >= ach.target) {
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

    const buildings = zeroBuildings();
    const rawBuildings = (parsed.buildings ?? {}) as Record<string, unknown>;
    for (const id of BUILDING_IDS) buildings[id] = Math.min(1_000_000_000, intNonNegative(rawBuildings[id], 0));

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

    // Income grows every frame, so evolution and income achievements can fire
    // without any direct player action.
    const stageWillChange = stageIndexForGold(this.state.totalRunGold) !== before;
    this.recompute();
    if (stageWillChange) {
      if (this.derived.stageIndex > before) {
        for (let stage = before + 1; stage <= this.derived.stageIndex; stage++) {
          this.emit({ type: 'evolution', from: stage - 1, to: stage });
        }
      }
      this.structRev++;
      this.unlockAchievementsAfterTick();
      this.notify();
    } else if (this.incomeAchievementMayUnlock()) {
      this.unlockAchievementsAfterTick();
      this.notify();
    }

    this.autoSaveTimer += step;
    if (this.autoSaveTimer >= AUTOSAVE_INTERVAL) {
      this.autoSaveTimer = 0;
      this.saveNow(true);
    }
  }

  private incomeAchievementMayUnlock(): boolean {
    for (const a of ACHIEVEMENTS) {
      if (this.state.achievements[a.id]) continue;
      if (a.metric === 'income' && this.derived.incomePerSec >= a.target) return true;
    }
    return false;
  }

  private unlockAchievementsAfterTick(): void {
    const unlocked: string[] = [];
    for (let pass = 0; pass < 3; pass++) {
      let found = false;
      for (const a of ACHIEVEMENTS) {
        if (this.state.achievements[a.id]) continue;
        if (this.achievementValue(a.metric) >= a.target) {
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
    const amount = Math.max(1, Math.round(d.clickGold * (crit ? d.critMult : 1)));
    this.state.gold += amount;
    this.state.totalRunGold += amount;
    this.state.totalGoldAllTime += amount;
    this.state.runClicks += 1;
    this.state.totalClicks += 1;
    if (crit) this.state.crits += 1;

    const structural = this.progress(true);
    if (structural) this.notify();
    return { amount, crit };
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

  canBuyNode(id: string): boolean {
    const node = TREE_NODE_BY_ID[id];
    return !!node && !this.state.nodes[id] && node.requires.every((req) => this.state.nodes[req]);
  }

  buyNode(id: string): ActionResult {
    const node = TREE_NODE_BY_ID[id];
    if (!node) return { ok: false, reason: 'Такого узла нет.' };
    if (this.state.nodes[id]) return { ok: false, reason: 'Этот узел уже сияет.' };
    if (!node.requires.every((req) => this.state.nodes[req])) {
      const missing = node.requires.find((req) => !this.state.nodes[req]);
      const missingName = missing ? TREE_NODE_BY_ID[missing]?.name : '';
      return { ok: false, reason: `Сначала откройте узел «${missingName ?? 'предыдущий'}».` };
    }
    if (this.state.gold + 1e-6 < node.cost) {
      return { ok: false, reason: 'Не хватает золота на этот узел.' };
    }
    this.state.gold = Math.max(0, this.state.gold - node.cost);
    this.state.nodes[id] = true;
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
    s.stars += gained;
    s.totalStars += gained;
    s.prestigeCount += 1;
    s.gold = 0;
    s.totalRunGold = 0;
    s.runClicks = 0;
    s.buildings = zeroBuildings();
    const fresh = createInitialState(s.sound);
    s.nodes = fresh.nodes;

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
    this.state.lastSeen = Date.now();
    this.progress(true);
    this.structRev++;
    this.saveNow(true);
    this.notify();
    return { ok: true };
  }

  /** Dynamic tutorial step: 0 click, 1 nest, 2 tree, 3 free play, -1 done. */
  tutorialStep(): number {
    if (this.state.tutorialDone) return -1;
    if (this.state.totalClicks === 0) return 0;
    if (this.state.buildings.nest === 0) return 1;
    if (this.derived.nodesOwned < 1) return 2;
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
