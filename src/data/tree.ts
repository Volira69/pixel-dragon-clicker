import type { IconName, TreeEffect, TreeNodeDef } from '../game/types';

export const RUNG_GROWTH = 1.6;

export const TREE_BRANCHES: { id: Exclude<TreeNodeDef['branch'], 'root'>; title: string; note: string }[] = [
  { id: 'claw', title: 'Коготь', note: 'сила клика и криты' },
  { id: 'wealth', title: 'Казна', note: 'множители, доход и оффлайн' },
  { id: 'horde', title: 'Стая', note: 'постройки, доход и клик' },
];

/** Layout hint for the UI: every branch now has seven sub-columns (lanes). */
export const TREE_LANES = 7;

interface NodeInput {
  id: string;
  name: string;
  desc: string;
  cost: number;
  branch: TreeNodeDef['branch'];
  tier: number;
  lane: number;
  requires: string[];
  icon: IconName;
  unlock?: TreeNodeDef['unlock'];
  effect?: TreeEffect;
  rungs?: number;
}

const N = (n: NodeInput): TreeNodeDef => ({
  ...n,
  rungs: n.rungs ?? (n.unlock ? 1 : 3),
});

const CLAW_NODES: TreeNodeDef[] = [
  // Main spine
  N({ id: 'claw_1', name: 'Крепкий коготь', desc: '+1 к базовому золоту за клик.', cost: 20, branch: 'claw', tier: 0, lane: 0, requires: ['root'], icon: 'claw', effect: { clickAdd: 1 } }),
  N({ id: 'claw_2', name: 'Золотая хватка', desc: '×2 к золоту за клик.', cost: 160, branch: 'claw', tier: 1, lane: 0, requires: ['claw_1'], icon: 'claw', effect: { clickMult: 2 } }),
  N({ id: 'claw_3', name: 'Критический удар', desc: '+10% к шансу критического клика.', cost: 900, branch: 'claw', tier: 2, lane: 0, requires: ['claw_2'], icon: 'crit', effect: { critChance: 0.1 } }),
  N({ id: 'claw_4', name: 'Хищный блеск', desc: '+5% к шансу критического клика и ×2 к силе крита.', cost: 6_000, branch: 'claw', tier: 3, lane: 0, requires: ['claw_3'], icon: 'crit', effect: { critChance: 0.05, critMultMult: 2 } }),
  N({ id: 'claw_5', name: 'Ярость дракона', desc: '×1,5 к золоту за клик.', cost: 45_000, branch: 'claw', tier: 4, lane: 0, requires: ['claw_4'], icon: 'root', effect: { clickMult: 1.5 } }),
  N({ id: 'claw_6', name: 'Лапа титана', desc: '×2 к золоту за клик.', cost: 450_000, branch: 'claw', tier: 5, lane: 0, requires: ['claw_5'], icon: 'paw', effect: { clickMult: 2 } }),
  N({ id: 'claw_7', name: 'Лапа полубога', desc: '×2 к золоту за клик.', cost: 9_000_000_000, branch: 'claw', tier: 6, lane: 0, requires: ['claw_6'], icon: 'paw', effect: { clickMult: 2 } }),
  N({ id: 'claw_8', name: 'Хватка бездны', desc: '×2 к золоту за клик.', cost: 80_000_000_000, branch: 'claw', tier: 7, lane: 0, requires: ['claw_7'], icon: 'claw', effect: { clickMult: 2 } }),
  N({ id: 'claw_9', name: 'Длань творца', desc: '×2 к золоту за клик.', cost: 5_120_000_000_000, branch: 'claw', tier: 8, lane: 0, requires: ['claw_8'], icon: 'sun', effect: { clickMult: 2 } }),
  N({ id: 'claw_10', name: 'Касание звёзд', desc: '×3 к золоту за клик.', cost: 51_200_000_000_000, branch: 'claw', tier: 9, lane: 0, requires: ['claw_9'], icon: 'star', effect: { clickMult: 3 } }),

  // Crit lane
  N({ id: 'claw_c1', name: 'Острый взгляд', desc: '+3% к шансу критического клика.', cost: 30_000, branch: 'claw', tier: 2, lane: 1, requires: ['claw_3'], icon: 'eye', effect: { critChance: 0.03 } }),
  N({ id: 'claw_c2', name: 'Кровавый след', desc: '×1,25 к силе критического клика.', cost: 600_000, branch: 'claw', tier: 3, lane: 1, requires: ['claw_c1'], icon: 'crit', effect: { critMultMult: 1.25 } }),
  N({ id: 'claw_c3', name: 'Двойной укус', desc: '×1,25 к золоту за критический клик.', cost: 22_500_000, branch: 'claw', tier: 4, lane: 1, requires: ['claw_c2'], icon: 'flame', effect: { critGoldMult: 1.25 } }),
  N({ id: 'claw_c4', name: 'Ярость хищника', desc: '+5% к шансу критического клика.', cost: 1_200_000_000, branch: 'claw', tier: 5, lane: 1, requires: ['claw_c3'], icon: 'eye', effect: { critChance: 0.05 } }),
  N({ id: 'claw_c5', name: 'Коронный удар', desc: '×1,5 к силе критического клика.', cost: 40_000_000_000, branch: 'claw', tier: 6, lane: 1, requires: ['claw_c4'], icon: 'crown', effect: { critMultMult: 1.5 } }),
  N({ id: 'claw_c6', name: 'Золотая лихорадка', desc: '×1,5 к золоту за критический клик.', cost: 3_840_000_000_000, branch: 'claw', tier: 7, lane: 1, requires: ['claw_c5'], icon: 'bolt', effect: { critGoldMult: 1.5 } }),
  N({ id: 'claw_c7', name: 'Глаз бури', desc: '+5% к шансу критического клика.', cost: 60_000_000_000_000, branch: 'claw', tier: 8, lane: 1, requires: ['claw_c6'], icon: 'eye', effect: { critChance: 0.05 } }),
  N({ id: 'claw_mega', name: 'Мега крит', desc: '10% шанс, что крит станет мега-критом: ×3 к золоту. Можно прокачать несколько раз.', cost: 10_000_000, branch: 'claw', tier: 6, lane: 1, requires: ['claw_c5'], icon: 'crit', effect: { megaCritChance: 0.1, megaCritMult: 3 }, rungs: 3 }),
  N({ id: 'claw_ultra', name: 'Ультра крит', desc: '5% шанс, что мега-крит станет ультра-критом: ×5 к золоту. Можно прокачать несколько раз.', cost: 1_000_000_000, branch: 'claw', tier: 8, lane: 1, requires: ['claw_mega'], icon: 'crown', effect: { ultraCritChance: 0.05, ultraCritMult: 5 }, rungs: 3 }),

  // Strength lane, then click-of-income rewards
  N({ id: 'claw_s1', name: 'Золотой коготь', desc: '+2 к базовому золоту за клик.', cost: 25_000, branch: 'claw', tier: 2, lane: 2, requires: ['claw_2'], icon: 'claw', effect: { clickAdd: 2 } }),
  N({ id: 'claw_s2', name: 'Драконья хватка', desc: '+5 к базовому золоту за клик.', cost: 800_000, branch: 'claw', tier: 3, lane: 2, requires: ['claw_s1'], icon: 'paw', effect: { clickAdd: 5 } }),
  N({ id: 'claw_s3', name: 'Титановые когти', desc: '+15 к базовому золоту за клик.', cost: 50_000_000, branch: 'claw', tier: 4, lane: 2, requires: ['claw_s2'], icon: 'paw', effect: { clickAdd: 15 } }),
  N({ id: 'claw_s4', name: 'Алмазные когти', desc: '+40 к базовому золоту за клик.', cost: 40_000_000_000, branch: 'claw', tier: 6, lane: 2, requires: ['claw_r1'], icon: 'gem', effect: { clickAdd: 40 } }),
  N({ id: 'claw_s5', name: 'Коготь пустоты', desc: '+100 к базовому золоту за клик.', cost: 8_000_000_000_000, branch: 'claw', tier: 8, lane: 2, requires: ['claw_r2'], icon: 'claw', effect: { clickAdd: 100 } }),
  N({ id: 'claw_r1', name: 'Метка добычи', desc: 'К золоту за клик добавляется 0,8% дохода в секунду.', cost: 2_000_000_000, branch: 'claw', tier: 5, lane: 2, requires: ['claw_s3'], icon: 'jar', effect: { clickOfIncome: 0.008 } }),
  N({ id: 'claw_r2', name: 'Сокровищница в лапах', desc: 'К золоту за клик добавляется ещё 1,5% дохода в секунду.', cost: 600_000_000_000, branch: 'claw', tier: 7, lane: 2, requires: ['claw_s4'], icon: 'jar', effect: { clickOfIncome: 0.015 } }),
  N({ id: 'claw_r3', name: 'Драконья жадность', desc: 'К золоту за клик добавляется ещё 2,5% дохода в секунду.', cost: 60_000_000_000_000, branch: 'claw', tier: 9, lane: 2, requires: ['claw_s5'], icon: 'jar', effect: { clickOfIncome: 0.025 } }),
  N({ id: 'claw_r4', name: 'Золотой приговор', desc: '×1,5 к золоту за клик.', cost: 600_000_000_000_000, branch: 'claw', tier: 10, lane: 2, requires: ['claw_r3'], icon: 'crown', effect: { clickMult: 1.5 } }),
  N({ id: 'claw_r5', name: 'Эхо дракона', desc: 'Каждый 10-й клик приносит втрое больше золота.', cost: 2_000_000_000_000_000, branch: 'claw', tier: 11, lane: 2, requires: ['claw_r4'], icon: 'bolt', effect: { clickEcho: 3 } }),
  N({ id: 'claw_r6', name: 'Коготь судьбы', desc: '×1,5 к золоту за клик.', cost: 30_000_000_000_000_000, branch: 'claw', tier: 12, lane: 2, requires: ['claw_r5'], icon: 'star', effect: { clickMult: 1.5 } }),

  // Echo-and-crit lane (lane 3)
  N({ id: 'claw_e1', name: 'Повторный взгляд', desc: '+2% к шансу критического клика. Можно прокачать несколько раз.', cost: 20_000, branch: 'claw', tier: 2, lane: 3, requires: ['claw_3'], icon: 'eye', effect: { critChance: 0.02 }, rungs: 4 }),
  N({ id: 'claw_e2', name: 'Стальной взгляд', desc: '+3% к шансу критического клика. Можно прокачать несколько раз.', cost: 120_000, branch: 'claw', tier: 4, lane: 3, requires: ['claw_e1'], icon: 'eye', effect: { critChance: 0.03 }, rungs: 3 }),
  N({ id: 'claw_e3', name: 'Резон крита', desc: '+0,25 к силе критического клика. Можно прокачать несколько раз.', cost: 800_000, branch: 'claw', tier: 6, lane: 3, requires: ['claw_e2'], icon: 'crit', effect: { critMultAdd: 0.25 }, rungs: 3 }),
  N({ id: 'claw_e4', name: 'Золотой след крита', desc: '+0,15 к золоту критического клика. Можно прокачать несколько раз.', cost: 40_000_000, branch: 'claw', tier: 8, lane: 3, requires: ['claw_e3'], icon: 'bolt', effect: { critGoldMultAdd: 0.15 }, rungs: 3 }),
  N({ id: 'claw_e5', name: 'Эхо удара', desc: 'Каждый 10-й клик приносит ещё на +1 множитель.', cost: 600_000_000, branch: 'claw', tier: 7, lane: 3, requires: ['claw_5'], icon: 'bolt', effect: { clickEchoAdd: 1 } }),
  N({ id: 'claw_e6', name: 'Многоголосое эхо', desc: 'Каждый 10-й клик приносит ещё на +1 множитель. Можно прокачать несколько раз.', cost: 30_000_000_000, branch: 'claw', tier: 9, lane: 3, requires: ['claw_e5'], icon: 'bolt', effect: { clickEchoAdd: 1 }, rungs: 3 }),
  N({ id: 'claw_e7', name: 'Усиление когтя', desc: '+30 к базовому золоту за клик. Можно прокачать несколько раз.', cost: 50_000_000_000_000, branch: 'claw', tier: 13, lane: 2, requires: ['claw_r6'], icon: 'paw', effect: { clickAdd: 30 }, rungs: 3 }),
  N({ id: 'claw_m1', name: 'Клик из дохода', desc: '+0,2 к множителю клика из дохода. Можно прокачать несколько раз.', cost: 4_000_000_000, branch: 'claw', tier: 5, lane: 3, requires: ['claw_2'], icon: 'claw', effect: { clickMultAdd: 0.2 }, rungs: 3 }),
  N({ id: 'claw_l4', name: 'Лапа 5-й полосы', desc: '+1 к базовому золоту за клик. Можно прокачать несколько раз.', cost: 100_000, branch: 'claw', tier: 3, lane: 4, requires: ['claw_1'], icon: 'claw', effect: { clickAdd: 1 }, rungs: 3 }),
  N({ id: 'claw_l5', name: 'Лапа 6-й полосы', desc: '+2% к шансу критического клика. Можно прокачать несколько раз.', cost: 500_000, branch: 'claw', tier: 4, lane: 5, requires: ['claw_3'], icon: 'crit', effect: { critChance: 0.02 }, rungs: 3 }),
  N({ id: 'claw_l6', name: 'Лапа 7-й полосы', desc: '+0,1 к золоту критического клика. Можно прокачать несколько раз.', cost: 2_000_000, branch: 'claw', tier: 5, lane: 6, requires: ['claw_c2'], icon: 'bolt', effect: { critGoldMultAdd: 0.1 }, rungs: 3 }),
  N({ id: 'claw_auto', name: 'Автокликер', desc: 'Дракон кликает сам: +5 кликов в секунду. Бонусы к кликам тоже работают.', cost: 500_000, branch: 'claw', tier: 4, lane: 4, requires: ['claw_2'], icon: 'claw', effect: { autoClick: 5 }, rungs: 5 }),
];

const WEALTH_NODES: TreeNodeDef[] = [
  // Main spine
  N({ id: 'wealth_1', name: 'Блестящие глаза', desc: '+25% ко всему золоту.', cost: 80, branch: 'wealth', tier: 0, lane: 0, requires: ['root'], icon: 'eye', effect: { allBonus: 0.25 } }),
  N({ id: 'wealth_2', name: 'Торгашеская жилка', desc: 'Все постройки дешевле на 10%.', cost: 550, branch: 'wealth', tier: 1, lane: 0, requires: ['wealth_1'], icon: 'sale', effect: { costMult: 0.9 } }),
  N({ id: 'wealth_3', name: 'Золотая аура', desc: '+75% к доходу всех построек.', cost: 3_500, branch: 'wealth', tier: 2, lane: 0, requires: ['wealth_2'], icon: 'coin', effect: { incomeBonus: 0.75 } }),
  N({ id: 'wealth_4', name: 'Монополия', desc: '×2 к доходу всех построек.', cost: 35_000, branch: 'wealth', tier: 3, lane: 0, requires: ['wealth_3'], icon: 'crown', effect: { incomeMult: 2 } }),
  N({ id: 'wealth_5', name: 'Дракон-магнат', desc: '×2 ко всему золоту.', cost: 350_000, branch: 'wealth', tier: 4, lane: 0, requires: ['wealth_4'], icon: 'crown', effect: { allMult: 2 } }),
  N({ id: 'wealth_6', name: 'Казначейство', desc: '×3 ко всему золоту.', cost: 3_000_000, branch: 'wealth', tier: 5, lane: 0, requires: ['wealth_5'], icon: 'coin', effect: { allMult: 3 } }),
  N({ id: 'wealth_7', name: 'Золотой поток', desc: '+25% ко всему золоту.', cost: 150_000_000, branch: 'wealth', tier: 6, lane: 0, requires: ['wealth_6'], icon: 'coin', effect: { allBonus: 0.25 } }),
  N({ id: 'wealth_8', name: 'Империя золота', desc: '+25% ко всему золоту.', cost: 10_000_000_000, branch: 'wealth', tier: 7, lane: 0, requires: ['wealth_7'], icon: 'crown', effect: { allBonus: 0.25 } }),
  N({ id: 'wealth_9', name: 'Мидас', desc: '+50% ко всему золоту.', cost: 1_280_000_000_000, branch: 'wealth', tier: 8, lane: 0, requires: ['wealth_8'], icon: 'crown', effect: { allBonus: 0.5 } }),
  N({ id: 'wealth_10', name: 'Сокровищница миров', desc: '+50% ко всему золоту.', cost: 25_600_000_000_000, branch: 'wealth', tier: 9, lane: 0, requires: ['wealth_9'], icon: 'gem', effect: { allBonus: 0.5 } }),

  // Building income lane
  N({ id: 'wealth_b1', name: 'Учёт и контроль', desc: '+10% к доходу всех построек.', cost: 60_000, branch: 'wealth', tier: 2, lane: 1, requires: ['wealth_3'], icon: 'scroll', effect: { incomeBonus: 0.1 } }),
  N({ id: 'wealth_b2', name: 'Торговая сеть', desc: '×1,25 к доходу всех построек.', cost: 2_500_000, branch: 'wealth', tier: 3, lane: 1, requires: ['wealth_b1'], icon: 'coin', effect: { incomeMult: 1.25 } }),
  N({ id: 'wealth_b3', name: 'Биржа драконов', desc: '×1,25 к доходу всех построек.', cost: 75_000_000, branch: 'wealth', tier: 4, lane: 1, requires: ['wealth_b2'], icon: 'scroll', effect: { incomeMult: 1.25 } }),
  N({ id: 'wealth_b4', name: 'Золотой картель', desc: '×1,25 к доходу всех построек.', cost: 10_000_000_000, branch: 'wealth', tier: 5, lane: 1, requires: ['wealth_b3'], icon: 'crown', effect: { incomeMult: 1.25 } }),
  N({ id: 'wealth_b5', name: 'Монетный двор', desc: '×1,25 к доходу всех построек.', cost: 1_920_000_000_000, branch: 'wealth', tier: 6, lane: 1, requires: ['wealth_b4'], icon: 'coin', effect: { incomeMult: 1.25 } }),
  N({ id: 'wealth_b6', name: 'Всемирный банк', desc: '×1,5 к доходу всех построек.', cost: 38_400_000_000_000, branch: 'wealth', tier: 7, lane: 1, requires: ['wealth_b5'], icon: 'crown', effect: { incomeMult: 1.5 } }),

  // All-gold percentage lane
  N({ id: 'wealth_a1', name: 'Золотой нюх', desc: '+10% ко всему золоту.', cost: 50_000_000_000, branch: 'wealth', tier: 8, lane: 1, requires: ['wealth_b6'], icon: 'eye', effect: { allBonus: 0.1 } }),
  N({ id: 'wealth_a2', name: 'Блеск самоцветов', desc: '+15% ко всему золоту.', cost: 3_840_000_000_000, branch: 'wealth', tier: 9, lane: 1, requires: ['wealth_a1'], icon: 'gem', effect: { allBonus: 0.15 } }),
  N({ id: 'wealth_a3', name: 'Аура богатства', desc: '+20% ко всему золоту.', cost: 51_200_000_000_000, branch: 'wealth', tier: 10, lane: 1, requires: ['wealth_a2'], icon: 'sun', effect: { allBonus: 0.2 } }),
  N({ id: 'wealth_a4', name: 'Сияние сокровищ', desc: '+25% ко всему золоту.', cost: 400_000_000_000_000, branch: 'wealth', tier: 11, lane: 1, requires: ['wealth_a3'], icon: 'sun', effect: { allBonus: 0.25 } }),
  N({ id: 'wealth_a5', name: 'Золотая вселенная', desc: '+35% ко всему золоту.', cost: 3_600_000_000_000_000, branch: 'wealth', tier: 12, lane: 1, requires: ['wealth_a4'], icon: 'star', effect: { allBonus: 0.35 } }),

  // Discounts, offline and event lane
  N({ id: 'wealth_d1', name: 'Оптовые скидки', desc: 'Постройки дешевле ещё на 2%.', cost: 120_000, branch: 'wealth', tier: 2, lane: 2, requires: ['wealth_2'], icon: 'sale', effect: { costMult: 0.98 } }),
  N({ id: 'wealth_d2', name: 'Своя логистика', desc: 'Постройки дешевле ещё на 2%.', cost: 20_000_000, branch: 'wealth', tier: 3, lane: 2, requires: ['wealth_d1'], icon: 'sale', effect: { costMult: 0.98 } }),
  N({ id: 'wealth_d3', name: 'Драконья бухгалтерия', desc: 'Постройки дешевле ещё на 3%.', cost: 4_000_000_000, branch: 'wealth', tier: 4, lane: 2, requires: ['wealth_d2'], icon: 'scroll', effect: { costMult: 0.97 } }),
  N({ id: 'wealth_d4', name: 'Налоговые лазейки', desc: 'Постройки дешевле ещё на 3%.', cost: 1_280_000_000_000, branch: 'wealth', tier: 5, lane: 2, requires: ['wealth_d3'], icon: 'scroll', effect: { costMult: 0.97 } }),
  N({ id: 'wealth_d5', name: 'Бездонный кошелёк', desc: 'Постройки дешевле ещё на 3%.', cost: 51_200_000_000_000, branch: 'wealth', tier: 6, lane: 2, requires: ['wealth_d4'], icon: 'jar', effect: { costMult: 0.97 } }),
  N({ id: 'wealth_o1', name: 'Верный сторож', desc: '+10% к оффлайн-доходу: дракон лучше стережёт казну, пока вас нет.', cost: 20_000_000_000, branch: 'wealth', tier: 7, lane: 2, requires: ['wealth_d5'], icon: 'shield', effect: { offlineRateAdd: 0.1 } }),
  N({ id: 'wealth_o2', name: 'Сонное царство', desc: '+4 ч к лимиту оффлайн-награды.', cost: 1_920_000_000_000, branch: 'wealth', tier: 8, lane: 2, requires: ['wealth_o1'], icon: 'moon', effect: { offlineCapAdd: 4 } }),
  N({ id: 'wealth_e1', name: 'Золотая приманка', desc: 'Фоновые события появляются на 25% чаще.', cost: 19_200_000_000_000, branch: 'wealth', tier: 9, lane: 2, requires: ['wealth_o2'], icon: 'feather', effect: { eventFreqMult: 1.25 } }),
  N({ id: 'wealth_e2', name: 'Драконья удача', desc: '+25% к золотой награде за фоновые события.', cost: 200_000_000_000_000, branch: 'wealth', tier: 10, lane: 2, requires: ['wealth_e1'], icon: 'luck', effect: { eventRewardMult: 1.25 } }),

  // Bonuses-and-income lane (lane 3)
  N({ id: 'wealth_f1', name: 'Усиление бонусов', desc: 'Бонусы «ко всему золоту» от узлов Древа работают на 50% сильнее.', cost: 45_000, branch: 'wealth', tier: 3, lane: 3, requires: ['wealth_3'], icon: 'sun', effect: { allBonusMult: 0.5 } }),
  N({ id: 'wealth_f2', name: 'Фиксированный доход', desc: '+5 золота в секунду. Можно прокачать несколько раз.', cost: 300_000, branch: 'wealth', tier: 5, lane: 3, requires: ['wealth_f1'], icon: 'coin', effect: { incomeAdd: 5 }, rungs: 3 }),
  N({ id: 'wealth_f3', name: 'Множитель оффлайна', desc: 'Оффлайн-доход умножается на 1,2.', cost: 5_000_000, branch: 'wealth', tier: 7, lane: 3, requires: ['wealth_f2'], icon: 'clock', effect: { offlineRateMult: 1.2 } }),
  N({ id: 'wealth_f4', name: 'Доходный поток', desc: '+10 золота в секунду. Можно прокачать несколько раз.', cost: 80_000_000, branch: 'wealth', tier: 9, lane: 3, requires: ['wealth_f3'], icon: 'coin', effect: { incomeAdd: 10 }, rungs: 4 }),
  N({ id: 'wealth_f5', name: 'Вечный блеск', desc: 'Бонусы «ко всему золоту» ещё на 30% сильнее.', cost: 1_200_000_000, branch: 'wealth', tier: 11, lane: 3, requires: ['wealth_f4'], icon: 'sun', effect: { allBonusMult: 0.3 } }),
  N({ id: 'wealth_f6', name: 'Всемирная биржа', desc: '×1,3 к доходу всех построек. Можно прокачать дважды.', cost: 800_000_000_000_000, branch: 'wealth', tier: 13, lane: 1, requires: ['wealth_a5'], icon: 'coin', effect: { incomeMult: 1.3 }, rungs: 2 }),
  N({ id: 'wealth_l4', name: 'Казна 5-й полосы', desc: '+5% ко всему золоту. Можно прокачать несколько раз.', cost: 100_000, branch: 'wealth', tier: 3, lane: 4, requires: ['wealth_1'], icon: 'coin', effect: { allBonus: 0.05 }, rungs: 3 }),
  N({ id: 'wealth_l5', name: 'Казна 6-й полосы', desc: '+0,1 к множителю оффлайна. Можно прокачать несколько раз.', cost: 500_000, branch: 'wealth', tier: 4, lane: 5, requires: ['wealth_f3'], icon: 'clock', effect: { offlineRateMult: 1.1 }, rungs: 3 }),
  N({ id: 'wealth_l6', name: 'Казна 7-й полосы', desc: '+0,1 к множителю бонусов. Можно прокачать несколько раз.', cost: 2_000_000, branch: 'wealth', tier: 5, lane: 6, requires: ['wealth_f1'], icon: 'sun', effect: { allBonusMult: 0.1 }, rungs: 3 }),
];

const HORDE_NODES: TreeNodeDef[] = [
  // Main spine: one node per building, the nest comes first
  N({ id: 'horde_1', name: 'Тёплый уголок', desc: 'Открывает постройку «Тёплое гнездо» в Лавке.', cost: 10, branch: 'horde', tier: 0, lane: 0, requires: ['root'], icon: 'building:nest', unlock: 'nest' }),
  N({ id: 'horde_2', name: 'Гномий контракт', desc: 'Открывает постройку «Гномы-рудокопы».', cost: 300, branch: 'horde', tier: 1, lane: 0, requires: ['horde_1'], icon: 'building:gnomes', unlock: 'gnomes' }),
  N({ id: 'horde_3', name: 'Мельничный заказ', desc: 'Открывает постройку «Мельница-монетница».', cost: 1_400, branch: 'horde', tier: 2, lane: 0, requires: ['horde_2'], icon: 'building:mill', unlock: 'mill' }),
  N({ id: 'horde_4', name: 'Кузнечный подряд', desc: 'Открывает постройку «Кузница».', cost: 4_200, branch: 'horde', tier: 3, lane: 0, requires: ['horde_3'], icon: 'building:forge', unlock: 'forge' }),
  N({ id: 'horde_5', name: 'Алхимический грант', desc: 'Открывает постройку «Алхимическая башня».', cost: 25_000, branch: 'horde', tier: 4, lane: 0, requires: ['horde_4'], icon: 'building:alchemy', unlock: 'alchemy' }),
  N({ id: 'horde_6', name: 'Библиотечный фонд', desc: 'Открывает постройку «Библиотека жадности».', cost: 150_000, branch: 'horde', tier: 5, lane: 0, requires: ['horde_5'], icon: 'building:library', unlock: 'library' }),
  N({ id: 'horde_7', name: 'Корабельный чертёж', desc: 'Открывает постройку «Воздушный корабль».', cost: 600_000, branch: 'horde', tier: 6, lane: 0, requires: ['horde_6'], icon: 'building:airship', unlock: 'airship' }),
  N({ id: 'horde_8', name: 'Вулканический цех', desc: 'Открывает постройку «Вулкан-гриль».', cost: 15_000_000, branch: 'horde', tier: 7, lane: 0, requires: ['horde_7'], icon: 'building:volcano', unlock: 'volcano' }),
  N({ id: 'horde_9', name: 'Небесный патент', desc: 'Открывает постройку «Обсерватория».', cost: 150_000_000, branch: 'horde', tier: 8, lane: 0, requires: ['horde_8'], icon: 'building:observatory', unlock: 'observatory' }),
  N({ id: 'horde_10', name: 'Налоговый кодекс', desc: 'Открывает постройку «Налоговая инспекция».', cost: 8_000_000_000, branch: 'horde', tier: 9, lane: 0, requires: ['horde_9'], icon: 'building:tax', unlock: 'tax' }),
  N({ id: 'horde_11', name: 'Башенные часы', desc: 'Открывает постройку «Часовая башня».', cost: 80_000_000_000, branch: 'horde', tier: 10, lane: 0, requires: ['horde_10'], icon: 'building:clocktower', unlock: 'clocktower' }),
  N({ id: 'horde_12', name: 'Лунная лицензия', desc: 'Открывает постройку «Лунная таможня».', cost: 5_120_000_000_000, branch: 'horde', tier: 11, lane: 0, requires: ['horde_11'], icon: 'building:moon', unlock: 'moon' }),
  N({ id: 'horde_13', name: 'Звёздная пристань', desc: 'Открывает постройку «Звёздная пристань».', cost: 40_000_000_000_000, branch: 'horde', tier: 12, lane: 0, requires: ['horde_12'], icon: 'building:starport', unlock: 'starport' }),
  N({ id: 'horde_14', name: 'Галактический склад', desc: 'Открывает постройку «Галактический склад».', cost: 400_000_000_000_000, branch: 'horde', tier: 13, lane: 0, requires: ['horde_13'], icon: 'building:warehouse', unlock: 'warehouse' }),

  // Upgrade lane: ×2 income for each building
  N({ id: 'horde_u1', name: 'Гнездовой уют', desc: '×2 к доходу тёплых гнёзд.', cost: 50, branch: 'horde', tier: 1, lane: 1, requires: ['horde_1'], icon: 'heart', effect: { buildingMult: { nest: 2 } } }),
  N({ id: 'horde_u2', name: 'Гномья смекалка', desc: '×2 к доходу гномов-рудокопов.', cost: 2_500, branch: 'horde', tier: 2, lane: 1, requires: ['horde_2'], icon: 'building:gnomes', effect: { buildingMult: { gnomes: 2 } } }),
  N({ id: 'horde_u3', name: 'Золотая мука', desc: '×2 к доходу мельниц-монетниц.', cost: 12_000, branch: 'horde', tier: 3, lane: 1, requires: ['horde_3'], icon: 'building:mill', effect: { buildingMult: { mill: 2 } } }),
  N({ id: 'horde_u4', name: 'Кузнечные меха', desc: '×2 к доходу кузниц.', cost: 40_000, branch: 'horde', tier: 4, lane: 1, requires: ['horde_4'], icon: 'building:forge', effect: { buildingMult: { forge: 2 } } }),
  N({ id: 'horde_u5', name: 'Алхимический катализатор', desc: '×2 к доходу алхимических башен.', cost: 200_000, branch: 'horde', tier: 5, lane: 1, requires: ['horde_5'], icon: 'building:alchemy', effect: { buildingMult: { alchemy: 2 } } }),
  N({ id: 'horde_u6', name: 'Вечные знания', desc: '×1,5 к доходу библиотек жадности.', cost: 3_000_000, branch: 'horde', tier: 6, lane: 1, requires: ['horde_6'], icon: 'building:library', effect: { buildingMult: { library: 1.5 } } }),
  N({ id: 'horde_u7', name: 'Попутный ветер', desc: '×1,5 к доходу воздушных кораблей.', cost: 20_000_000, branch: 'horde', tier: 7, lane: 1, requires: ['horde_7'], icon: 'building:airship', effect: { buildingMult: { airship: 1.5 } } }),
  N({ id: 'horde_u8', name: 'Двойное жаркое', desc: '×1,5 к доходу вулканов-грилей.', cost: 100_000_000, branch: 'horde', tier: 8, lane: 1, requires: ['horde_8'], icon: 'building:volcano', effect: { buildingMult: { volcano: 1.5 } } }),
  N({ id: 'horde_u9', name: 'Звёздные линзы', desc: '×1,5 к доходу обсерваторий.', cost: 5_000_000_000, branch: 'horde', tier: 9, lane: 1, requires: ['horde_9'], icon: 'building:observatory', effect: { buildingMult: { observatory: 1.5 } } }),
  N({ id: 'horde_u10', name: 'Точный ход', desc: '×1,5 к доходу часовых башен.', cost: 40_000_000_000, branch: 'horde', tier: 10, lane: 1, requires: ['horde_10'], icon: 'building:clocktower', effect: { buildingMult: { clocktower: 1.5 } } }),
  N({ id: 'horde_u11', name: 'Лунный склад', desc: '×1,5 к доходу лунных таможен.', cost: 25_600_000_000_000, branch: 'horde', tier: 11, lane: 1, requires: ['horde_11'], icon: 'building:moon', effect: { buildingMult: { moon: 1.5 } } }),
  N({ id: 'horde_u12', name: 'Галактический фрахт', desc: '×1,5 к доходу звёздных пристаней.', cost: 200_000_000_000_000, branch: 'horde', tier: 12, lane: 1, requires: ['horde_12'], icon: 'building:starport', effect: { buildingMult: { starport: 1.5 } } }),

  // Natural-income lane (lane 3)
  N({ id: 'horde_f1', name: 'Природный приток', desc: '+2% к доходу всех построек. Можно прокачать несколько раз.', cost: 60, branch: 'horde', tier: 2, lane: 3, requires: ['horde_2'], icon: 'heart', effect: { incomeBonus: 0.02 }, rungs: 3 }),
  N({ id: 'horde_f2', name: 'Торговая жила', desc: '+5% к доходу всех построек.', cost: 2_000, branch: 'horde', tier: 5, lane: 3, requires: ['horde_f1'], icon: 'coin', effect: { incomeBonus: 0.05 } }),
  N({ id: 'horde_f3', name: 'Копатель прибыли', desc: '+8% к доходу всех построек. Можно прокачать несколько раз.', cost: 50_000_000, branch: 'horde', tier: 8, lane: 3, requires: ['horde_f2'], icon: 'paw', effect: { incomeBonus: 0.08 }, rungs: 4 }),
  N({ id: 'horde_f4', name: 'Клик из дохода', desc: '+0,2 к множителю клика.', cost: 4_000_000_000, branch: 'horde', tier: 10, lane: 3, requires: ['horde_f3'], icon: 'claw', effect: { clickMultAdd: 0.2 } }),
  N({ id: 'horde_f5', name: 'Стальной приток', desc: '+15% к доходу всех построек. Можно прокачать несколько раз.', cost: 60_000_000_000, branch: 'horde', tier: 12, lane: 3, requires: ['horde_f4'], icon: 'paw', effect: { incomeBonus: 0.15 }, rungs: 3 }),
  N({ id: 'horde_f6', name: 'Галактический склад', desc: '×1,3 к доходу звёздной пристани. Можно прокачать дважды.', cost: 700_000_000_000_000, branch: 'horde', tier: 13, lane: 1, requires: ['horde_u12'], icon: 'building:starport', effect: { buildingMult: { starport: 1.3 } }, rungs: 2 }),
  N({ id: 'horde_l4', name: 'Стая 5-й полосы', desc: '+2% к доходу всех построек. Можно прокачать несколько раз.', cost: 100_000, branch: 'horde', tier: 3, lane: 4, requires: ['horde_2'], icon: 'heart', effect: { incomeBonus: 0.02 }, rungs: 3 }),
  N({ id: 'horde_l5', name: 'Стая 6-й полосы', desc: '+0,1 к множителю клика. Можно прокачать несколько раз.', cost: 500_000, branch: 'horde', tier: 4, lane: 5, requires: ['horde_3'], icon: 'claw', effect: { clickMultAdd: 0.1 }, rungs: 3 }),
  N({ id: 'horde_l6', name: 'Стая 7-й полосы', desc: '+0,1 к множителю крита. Можно прокачать несколько раз.', cost: 2_000_000, branch: 'horde', tier: 5, lane: 6, requires: ['horde_4'], icon: 'crit', effect: { critMultAdd: 0.1 }, rungs: 3 }),
];

export const TREE_NODES: TreeNodeDef[] = [
  {
    id: 'root',
    name: 'Искра дракона',
    desc: 'С неё начинается любая легенда о золоте.',
    cost: 0,
    branch: 'root',
    tier: -1,
    lane: 0,
    requires: [],
    icon: 'root',
  },
  ...CLAW_NODES,
  ...WEALTH_NODES,
  ...HORDE_NODES,
];

export const TREE_NODE_BY_ID: Record<string, TreeNodeDef> = TREE_NODES.reduce(
  (acc, n) => {
    acc[n.id] = n;
    return acc;
  },
  {} as Record<string, TreeNodeDef>,
);

export const NON_ROOT_NODE_COUNT = TREE_NODES.filter((n) => n.id !== 'root').length;

/** Nodes that open a building in the shop. */
export const BUILDING_UNLOCK_NODES: string[] = TREE_NODES.filter((n) => n.unlock).map((n) => n.id);
