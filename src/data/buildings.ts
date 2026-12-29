import type { BuildingDef, BuildingId } from '../game/types';

/**
 * Thirteen buildings. Every building is opened by a node of the «Стая» branch
 * in the dragon tree — even the very first nest.
 */
export const BUILDINGS: BuildingDef[] = [
  {
    id: 'nest',
    name: 'Тёплое гнездо',
    desc: 'Солома, лампочка и одна очень занятая мышь-экономка.',
    baseCost: 15,
    income: 0.2,
    growth: 1.14,
    unlock: 'horde_1',
    sprite: 'nest',
  },
  {
    id: 'gnomes',
    name: 'Гномы-рудокопы',
    desc: 'Копают усердно. Жалуются громко. Золото несут молча.',
    baseCost: 120,
    income: 1.5,
    growth: 1.14,
    unlock: 'horde_2',
    sprite: 'gnomes',
  },
  {
    id: 'mill',
    name: 'Мельница-монетница',
    desc: 'Мелит золотые зёрна в звонкую муку. Ветряк крутится — казна пухнет.',
    baseCost: 480,
    income: 4.6,
    growth: 1.14,
    unlock: 'horde_3',
    sprite: 'mill',
  },
  {
    id: 'forge',
    name: 'Кузница',
    desc: 'Куёт монеты из того, что плохо лежит. Обычно — у соседей.',
    baseCost: 1_100,
    income: 10,
    growth: 1.15,
    unlock: 'horde_4',
    sprite: 'forge',
  },
  {
    id: 'alchemy',
    name: 'Алхимическая башня',
    desc: 'Свинец в золото. По четвергам — наоборот, но об этом молчим.',
    baseCost: 12_000,
    income: 75,
    growth: 1.15,
    unlock: 'horde_5',
    sprite: 'alchemy',
  },
  {
    id: 'library',
    name: 'Библиотека жадности',
    desc: 'Книги здесь учат только одному: как разбогатеть. И как не делиться.',
    baseCost: 48_000,
    income: 240,
    growth: 1.15,
    unlock: 'horde_6',
    sprite: 'library',
  },
  {
    id: 'airship',
    name: 'Воздушный корабль',
    desc: 'Возит золото с неба. Обратно, к счастью, тоже.',
    baseCost: 130_000,
    income: 550,
    growth: 1.15,
    unlock: 'horde_7',
    sprite: 'airship',
  },
  {
    id: 'volcano',
    name: 'Вулкан-гриль',
    desc: 'Шашлык из метеоритов. Зола идёт в казну, дым — соседям.',
    baseCost: 1_500_000,
    income: 4_000,
    growth: 1.15,
    unlock: 'horde_8',
    sprite: 'volcano',
  },
  {
    id: 'observatory',
    name: 'Обсерватория',
    desc: 'Считает звёзды и пошлины с метеоритов. Телескоп смотрит строго в кошелёк.',
    baseCost: 7_500_000,
    income: 16_000,
    growth: 1.15,
    unlock: 'horde_9',
    sprite: 'observatory',
  },
  {
    id: 'tax',
    name: 'Налоговая инспекция',
    desc: 'Приходит сама. Уходит с золотом. Но не с вашим.',
    baseCost: 18_000_000,
    income: 30_000,
    growth: 1.15,
    unlock: 'horde_10',
    sprite: 'tax',
  },
  {
    id: 'clocktower',
    name: 'Часовая башня',
    desc: 'Каждое тиканье — золотая монета. Время здесь работает только на дракона.',
    baseCost: 90_000_000,
    income: 130_000,
    growth: 1.15,
    unlock: 'horde_11',
    sprite: 'clocktower',
  },
  {
    id: 'moon',
    name: 'Лунная таможня',
    desc: 'Пошлина за звёздную пыль. Наличными, без сдачи.',
    baseCost: 220_000_000,
    income: 220_000,
    growth: 1.15,
    unlock: 'horde_12',
    sprite: 'moon',
  },
  {
    id: 'starport',
    name: 'Звёздная пристань',
    desc: 'Отправляет корабли за золотом в другие галактики. Возвращаются все. Почти.',
    baseCost: 2_500_000_000,
    income: 2_200_000,
    growth: 1.15,
    unlock: 'horde_13',
    sprite: 'starport',
  },
];

export const BUILDING_BY_ID: Record<BuildingId, BuildingDef> = BUILDINGS.reduce(
  (acc, b) => {
    acc[b.id] = b;
    return acc;
  },
  {} as Record<BuildingId, BuildingDef>,
);

export const BUILDING_IDS: BuildingId[] = BUILDINGS.map((b) => b.id);
