import type { EternalDef } from '../game/types';

export const BASE_OFFLINE_RATE = 0.5;
export const BASE_OFFLINE_CAP_HOURS = 8;
export const LEGACY_BONUS_PER_PRESTIGE = 0.2;
export const ACHIEVEMENT_BONUS = 0.03;

export const ETERNALS: EternalDef[] = [
  {
    id: 'golden_scale',
    name: 'Золотая чешуя',
    desc: '+25% ко всему золоту за уровень.',
    baseCost: 6,
    growth: 1.55,
    maxLevel: 10,
    icon: 'coin',
    costUnit: 'ур.',
  },
  {
    id: 'strong_paw',
    name: 'Крепкая лапа',
    desc: '+1 к базовому клику за уровень.',
    baseCost: 4,
    growth: 1.5,
    maxLevel: 12,
    icon: 'paw',
    costUnit: 'ур.',
  },
  {
    id: 'dragon_luck',
    name: 'Удача дракона',
    desc: '+2% к шансу критического клика за уровень.',
    baseCost: 5,
    growth: 1.55,
    maxLevel: 8,
    icon: 'luck',
    costUnit: 'ур.',
  },
  {
    id: 'full_belly',
    name: 'Сытое брюхо',
    desc: '+10% к оффлайн-доходу и +2 ч к лимиту за уровень.',
    baseCost: 5,
    growth: 1.6,
    maxLevel: 5,
    icon: 'heart',
    costUnit: 'ур.',
  },
  {
    id: 'star_magnet',
    name: 'Звёздный магнит',
    desc: '+15% к звёздам за перерождение за уровень.',
    baseCost: 8,
    growth: 1.6,
    maxLevel: 8,
    icon: 'magnet',
    costUnit: 'ур.',
  },
];

export const ETERNAL_BY_ID = ETERNALS.reduce(
  (acc, e) => {
    acc[e.id] = e;
    return acc;
  },
  {} as Record<(typeof ETERNALS)[number]['id'], EternalDef>,
);
