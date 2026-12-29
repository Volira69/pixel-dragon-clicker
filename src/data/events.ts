import type { EventDef, EventKind } from '../game/types';

/**
 * Background events that fly, crawl or drift across the scene. Click one to
 * collect either coins or a temporary click bonus. Every kind has its own
 * sprite, path, reward and spawn weight.
 */
export const EVENTS: EventDef[] = [
  {
    id: 'bird',
    name: 'Золотая птица',
    hint: 'Горсть монет',
    effect: 'coins',
    coinsSeconds: 40,
    minClickMult: 12,
    weight: 30,
  },
  {
    id: 'beetle',
    name: 'Жук-золотоед',
    hint: 'Немного монет',
    effect: 'coins',
    coinsSeconds: 25,
    minClickMult: 8,
    weight: 22,
  },
  {
    id: 'firefly',
    name: 'Светлячок удачи',
    hint: '×2 к золоту за клик на 30 с',
    effect: 'buff',
    buffMult: 2,
    buffSeconds: 30,
    weight: 20,
  },
  {
    id: 'meteor',
    name: 'Золотой метеор',
    hint: 'Много монет',
    effect: 'coins',
    coinsSeconds: 90,
    minClickMult: 20,
    weight: 10,
  },
  {
    id: 'spirit',
    name: 'Дух казны',
    hint: '×3 к золоту за клик на 20 с',
    effect: 'buff',
    buffMult: 3,
    buffSeconds: 20,
    weight: 9,
  },
  {
    id: 'wishstar',
    name: 'Звезда желаний',
    hint: '×2 к золоту за клик на 60 с',
    effect: 'buff',
    buffMult: 2,
    buffSeconds: 60,
    weight: 7,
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
export const EVENT_AVG_INTERVAL = 52;
export const EVENT_MIN_INTERVAL = 14;
