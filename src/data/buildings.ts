import type { BuildingDef, BuildingId } from '../game/types';

export const BUILDINGS: BuildingDef[] = [
  {
    id: 'nest',
    name: 'Тёплое гнездо',
    desc: 'Солома, лампочка и одна очень занятая мышь-экономка.',
    baseCost: 15,
    income: 0.2,
    growth: 1.14,
    unlock: null,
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
    id: 'forge',
    name: 'Кузница',
    desc: 'Куёт монеты из того, что плохо лежит. Обычно — у соседей.',
    baseCost: 1_100,
    income: 10,
    growth: 1.15,
    unlock: 'horde_3',
    sprite: 'forge',
  },
  {
    id: 'alchemy',
    name: 'Алхимическая башня',
    desc: 'Свинец в золото. По четвергам — наоборот, но об этом молчим.',
    baseCost: 12_000,
    income: 75,
    growth: 1.15,
    unlock: 'horde_4',
    sprite: 'alchemy',
  },
  {
    id: 'airship',
    name: 'Воздушный корабль',
    desc: 'Возит золото с неба. Обратно, к счастью, тоже.',
    baseCost: 130_000,
    income: 550,
    growth: 1.15,
    unlock: 'horde_5',
    sprite: 'airship',
  },
  {
    id: 'volcano',
    name: 'Вулкан-гриль',
    desc: 'Шашлык из метеоритов. Зола идёт в казну, дым — соседям.',
    baseCost: 1_500_000,
    income: 4_000,
    growth: 1.15,
    unlock: 'horde_6',
    sprite: 'volcano',
  },
  {
    id: 'tax',
    name: 'Налоговая инспекция',
    desc: 'Приходит сама. Уходит с золотом. Но не с вашим.',
    baseCost: 18_000_000,
    income: 30_000,
    growth: 1.15,
    unlock: 'horde_7',
    sprite: 'tax',
  },
  {
    id: 'moon',
    name: 'Лунная таможня',
    desc: 'Пошлина за звёздную пыль. Наличными, без сдачи.',
    baseCost: 220_000_000,
    income: 220_000,
    growth: 1.15,
    unlock: 'horde_8',
    sprite: 'moon',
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
