import type { EternalDef, EternalId } from '../game/types';

export const BASE_OFFLINE_RATE = 0.5;
export const BASE_OFFLINE_CAP_HOURS = 8;
export const LEGACY_BONUS_PER_PRESTIGE = 0.2;
export const ACHIEVEMENT_BONUS = 0.03;
export const BASE_CRIT_CHANCE = 0.05;
export const BASE_CRIT_MULT = 5;
export const CRIT_CHANCE_CAP = 0.8;

/** Starting gold after prestige: 500 × 4 per level above zero. */
export function stashGold(level: number): number {
  if (level <= 0) return 0;
  return Math.round(500 * Math.pow(4, level - 1));
}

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
  {
    id: 'crit_fang',
    name: 'Смертельный клык',
    desc: '+15% к золоту за критический клик за уровень.',
    baseCost: 40,
    growth: 1.6,
    maxLevel: 8,
    icon: 'crit',
    costUnit: 'ур.',
  },
  {
    id: 'sharp_claws',
    name: 'Острые когти',
    desc: '+20% к золоту за клик за уровень.',
    baseCost: 35,
    growth: 1.55,
    maxLevel: 10,
    icon: 'claw',
    costUnit: 'ур.',
  },
  {
    id: 'deep_dream',
    name: 'Глубокий сон',
    desc: '+2 ч к лимиту оффлайн-награды за уровень.',
    baseCost: 25,
    growth: 1.5,
    maxLevel: 5,
    icon: 'moon',
    costUnit: 'ур.',
  },
  {
    id: 'golden_stash',
    name: 'Золотая заначка',
    desc: 'Начинать забег после перерождения с золотом: 500 × 4 за уровень (500, 2K, 8K…).',
    baseCost: 40,
    growth: 1.6,
    maxLevel: 6,
    icon: 'jar',
    costUnit: 'ур.',
  },
  {
    id: 'haggle',
    name: 'Торгашеский нюх',
    desc: 'Все постройки дешевле на 3% за уровень.',
    baseCost: 45,
    growth: 1.6,
    maxLevel: 6,
    icon: 'sale',
    costUnit: 'ур.',
  },
  {
    id: 'eagle_ear',
    name: 'Чуткий слух',
    desc: 'Фоновые события появляются на 20% чаще за уровень.',
    baseCost: 30,
    growth: 1.55,
    maxLevel: 5,
    icon: 'feather',
    costUnit: 'ур.',
  },
  {
    id: 'companion',
    name: 'Дракон-компаньон',
    desc: 'Маленький дракончик летает рядом и сам ловит события: +8% к шансу поимки за уровень (до 80%) и +5% ко всему золоту за уровень.',
    baseCost: 25,
    growth: 1.55,
    maxLevel: 10,
    icon: 'wing',
    costUnit: 'ур.',
  },
  {
    id: 'golden_bait',
    name: 'Золотая приманка',
    desc: '+20% к золотой награде за фоновые события за уровень.',
    baseCost: 40,
    growth: 1.55,
    maxLevel: 8,
    icon: 'star',
    costUnit: 'ур.',
  },
  {
    id: 'long_moment',
    name: 'Щедрый миг',
    desc: '+15% к длительности бонуса «усиление клика» за уровень.',
    baseCost: 30,
    growth: 1.5,
    maxLevel: 5,
    icon: 'clock',
    costUnit: 'ур.',
  },
  {
    id: 'rich_vein',
    name: 'Золотая жила',
    desc: '+15% к доходу всех построек за уровень.',
    baseCost: 50,
    growth: 1.6,
    maxLevel: 10,
    icon: 'crown',
    costUnit: 'ур.',
  },
  {
    id: 'ancient_wisdom',
    name: 'Мудрость веков',
    desc: 'Узлы Древа дракона дешевле на 3% за уровень.',
    baseCost: 35,
    growth: 1.55,
    maxLevel: 6,
    icon: 'tree',
    costUnit: 'ур.',
  },
  {
    id: 'star_legacy',
    name: 'Звёздное наследие',
    desc: 'Наследие за каждое перерождение +5%: 20% → 25% → 30%… за уровень.',
    baseCost: 60,
    growth: 1.6,
    maxLevel: 5,
    icon: 'sun',
    costUnit: 'ур.',
  },
];

export const ETERNAL_BY_ID = ETERNALS.reduce(
  (acc, e) => {
    acc[e.id] = e;
    return acc;
  },
  {} as Record<EternalId, EternalDef>,
);
