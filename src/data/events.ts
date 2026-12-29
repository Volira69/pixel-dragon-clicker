import type { EventDef, EventKind } from '../game/types';

/**
 * Background events that fly, crawl or drift across the scene. Click one to
 * collect coins, a temporary click bonus or a temporary income multiplier.
 * Every kind has its own sprite, path, reward and spawn weight.
 */
export const EVENTS: EventDef[] = [
  {
    id: 'bird',
    name: 'Золотая птица',
    hint: 'Горсть монет',
    effect: 'coins',
    coinsSeconds: 40,
    minClickMult: 12,
    weight: 26,
  },
  {
    id: 'beetle',
    name: 'Жук-золотоед',
    hint: 'Немного монет',
    effect: 'coins',
    coinsSeconds: 25,
    minClickMult: 8,
    weight: 20,
  },
  {
    id: 'firefly',
    name: 'Светлячок удачи',
    hint: '×2 к золоту за клик на 30 с',
    effect: 'buff',
    buffMult: 2,
    buffSeconds: 30,
    weight: 17,
  },
  {
    id: 'meteor',
    name: 'Золотой метеор',
    hint: 'Много монет',
    effect: 'coins',
    coinsSeconds: 90,
    minClickMult: 20,
    weight: 9,
  },
  {
    id: 'spirit',
    name: 'Дух казны',
    hint: '×3 к золоту за клик на 20 с',
    effect: 'buff',
    buffMult: 3,
    buffSeconds: 20,
    weight: 8,
  },
  {
    id: 'wishstar',
    name: 'Звезда желаний',
    hint: '×2 к золоту за клик на 60 с',
    effect: 'buff',
    buffMult: 2,
    buffSeconds: 60,
    weight: 6,
  },
  {
    id: 'rain',
    name: 'Метеоритный дождь',
    hint: '5 метеоров: поймайте все — ×2 к клику на 20 с',
    effect: 'shower',
    coinsSeconds: 9,
    minClickMult: 4,
    showerCount: 5,
    perfectBuffMult: 2,
    perfectBuffSeconds: 20,
    weight: 9,
  },
  {
    id: 'vein',
    name: 'Золотая жила',
    hint: '×3 к доходу на 25 с',
    effect: 'income',
    buffMult: 3,
    buffSeconds: 25,
    weight: 8,
  },
  {
    id: 'whale',
    name: 'Небесный кит',
    hint: 'Огромная горсть монет',
    effect: 'coins',
    coinsSeconds: 150,
    minClickMult: 30,
    weight: 5,
  },
];

export const EVENT_BY_ID: Record<EventKind, EventDef> = EVENTS.reduce(
  (acc, e) => {
    acc[e.id] = e;
    return acc;
  },
  {} as Record<EventKind, EventDef>,
);

/** Average seconds between events before bonuses. */
export const EVENT_AVG_INTERVAL = 42;
export const EVENT_MIN_INTERVAL = 12;
