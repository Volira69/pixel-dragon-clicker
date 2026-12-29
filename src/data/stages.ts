import type { StageDef } from '../game/types';

export const PRESTIGE_MIN_RUN_GOLD = 1_000_000;

/**
 * Eleven stages. The first six are the classic run; stages 7–11 are reachable
 * in a first run too, but the thresholds grow fast, so a prestige (legacy,
 * stars, eternal upgrades, head start) is the efficient way to see them.
 */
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
  {
    id: 'crystal',
    name: 'Кристальный',
    epithet: 'Самоцветный',
    threshold: 50_000_000_000,
    lore: 'Чешуя звенит, как бокалы. Соседи завидуют тихо.',
    sceneName: 'Хрустальные пики',
  },
  {
    id: 'mythic',
    name: 'Мифический',
    epithet: 'Легендарный',
    threshold: 1_000_000_000_000,
    lore: 'О нём слагают легенды. Он слагает проценты.',
    sceneName: 'Острова мифов',
  },
  {
    id: 'divine',
    name: 'Божественный',
    epithet: 'Сияющий',
    threshold: 25_000_000_000_000,
    lore: 'Его нимб — из чистого золота. Налоговая в восторге.',
    sceneName: 'Небесный чертог',
  },
  {
    id: 'chrono',
    name: 'Хранитель времён',
    epithet: 'Вневременной',
    threshold: 500_000_000_000_000,
    lore: 'Он помнит ваши первые клики. И ещё не такое припомнит.',
    sceneName: 'Река времени',
  },
  {
    id: 'primordial',
    name: 'Первородный',
    epithet: 'Творец',
    threshold: 10_000_000_000_000_000,
    lore: 'Дракон, с которого начались все остальные. И все долги.',
    sceneName: 'Начало начал',
  },
];

/** Index of the last "classic" stage. Later stages are the long-term goal. */
export const CLASSIC_LAST_STAGE = 5;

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
