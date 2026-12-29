import type { StageDef } from '../game/types';

export const PRESTIGE_MIN_RUN_GOLD = 1_000_000;

export const STAGES: StageDef[] = [
  {
    id: 'egg',
    name: 'Яйцо',
    epithet: 'Тихая кладка',
    threshold: 0,
    lore: 'Спит. Иногда храпит золотом.',
    sceneName: 'Рассвет в питомнике',
  },
  {
    id: 'hatchling',
    name: 'Дракончик',
    epithet: 'Писклявый',
    threshold: 100,
    lore: 'Уже кусается. Пока только за монетки.',
    sceneName: 'Утро на лужайке',
  },
  {
    id: 'teen',
    name: 'Подросток',
    epithet: 'Колючий',
    threshold: 1_500,
    lore: 'Крылья больше наглости. Гормоны — в дым.',
    sceneName: 'Золотой полдень',
  },
  {
    id: 'adult',
    name: 'Взрослый',
    epithet: 'Солидный',
    threshold: 25_000,
    lore: 'Налоги платит? Нет. Налоги — ему.',
    sceneName: 'Багровый закат',
  },
  {
    id: 'ancient',
    name: 'Древний',
    epithet: 'Венценосный',
    threshold: 300_000,
    lore: 'Помнит, как появлялись звёзды. И должники.',
    sceneName: 'Ночь древних',
  },
  {
    id: 'cosmic',
    name: 'Космический',
    epithet: 'Галактический',
    threshold: 3_000_000,
    lore: 'Его чешуйки — туманности. Его долги — тоже.',
    sceneName: 'Космическая бездна',
  },
];

export function stageIndexForGold(runGold: number): number {
  let index = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (runGold >= STAGES[i].threshold) index = i;
  }
  return index;
}

/** Each evolution makes the whole hoard a little richer. */
export function stageMultiplier(stageIndex: number): number {
  return 1 + stageIndex * 0.15;
}
