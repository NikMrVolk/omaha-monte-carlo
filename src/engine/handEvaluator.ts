import type { Card, HandRank } from "./types";

// Категории комбинаций (чем больше — тем сильнее)
export const CATEGORY = {
  HIGH_CARD: 0,
  PAIR: 1,
  TWO_PAIR: 2,
  TRIPS: 3,
  STRAIGHT: 4,
  FLUSH: 5,
  FULL_HOUSE: 6,
  QUADS: 7,
  STRAIGHT_FLUSH: 8,
} as const;

// Возвращает старшую карту стрита по набору уникальных рангов (Set чисел 2..14)
// или null, если стрита нет. Учитывает "колесо" A-2-3-4-5 (старшая = 5).
function straightHigh(rankSet: Set<number>): number | null {
  const has = (r: number) => rankSet.has(r);
  // Обычные стриты от старшего к младшему
  for (let high = 14; high >= 5; high--) {
    if (has(high) && has(high - 1) && has(high - 2) && has(high - 3) && has(high - 4)) {
      return high;
    }
  }
  // Колесо A-2-3-4-5
  if (has(14) && has(2) && has(3) && has(4) && has(5)) {
    return 5;
  }
  return null;
}

// Оценивает ровно 5 карт. Возвращает массив [категория, тай-брейки...],
// который можно сравнивать лексикографически (compareRanks).
export function evaluate5(cards: Card[]): HandRank {
  if (cards.length !== 5) {
    throw new Error(`evaluate5 ожидает 5 карт, получено ${cards.length}`);
  }

  const ranks = cards.map((c) => c.rank);
  const suits = cards.map((c) => c.suit);

  // Подсчёт количества каждого ранга
  const countByRank = new Map<number, number>();
  for (const r of ranks) {
    countByRank.set(r, (countByRank.get(r) || 0) + 1);
  }

  // Группы вида { count, rank }, сортировка: сначала по count, потом по rank
  const groups = [...countByRank.entries()]
    .map(([rank, count]) => ({ rank, count }))
    .sort((a, b) => b.count - a.count || b.rank - a.rank);

  const isFlush = suits.every((s) => s === suits[0]);
  const rankSet = new Set(ranks);
  const sHigh = straightHigh(rankSet);
  const isStraight = sHigh !== null;

  if (isStraight && isFlush) {
    return [CATEGORY.STRAIGHT_FLUSH, sHigh];
  }

  // Каре: [4, 1]
  if (groups[0].count === 4) {
    return [CATEGORY.QUADS, groups[0].rank, groups[1].rank];
  }

  // Фулл-хаус: [3, 2]
  if (groups[0].count === 3 && groups[1].count === 2) {
    return [CATEGORY.FULL_HOUSE, groups[0].rank, groups[1].rank];
  }

  if (isFlush) {
    const desc = [...ranks].sort((a, b) => b - a);
    return [CATEGORY.FLUSH, ...desc];
  }

  if (isStraight) {
    return [CATEGORY.STRAIGHT, sHigh];
  }

  // Сет: [3, 1, 1]
  if (groups[0].count === 3) {
    const kickers = groups.slice(1).map((g) => g.rank).sort((a, b) => b - a);
    return [CATEGORY.TRIPS, groups[0].rank, ...kickers];
  }

  // Две пары: [2, 2, 1]
  if (groups[0].count === 2 && groups[1].count === 2) {
    const highPair = Math.max(groups[0].rank, groups[1].rank);
    const lowPair = Math.min(groups[0].rank, groups[1].rank);
    return [CATEGORY.TWO_PAIR, highPair, lowPair, groups[2].rank];
  }

  // Пара: [2, 1, 1, 1]
  if (groups[0].count === 2) {
    const kickers = groups.slice(1).map((g) => g.rank).sort((a, b) => b - a);
    return [CATEGORY.PAIR, groups[0].rank, ...kickers];
  }

  // Старшая карта
  const desc = [...ranks].sort((a, b) => b - a);
  return [CATEGORY.HIGH_CARD, ...desc];
}

// Сравнивает два ранга (массивы из evaluate5).
// > 0 если a сильнее, < 0 если b сильнее, 0 при равенстве.
export function compareRanks(a: HandRank, b: HandRank): number {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const av = a[i] || 0;
    const bv = b[i] || 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}
