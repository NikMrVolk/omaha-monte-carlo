import { evaluate5, compareRanks } from "./handEvaluator";
import type { Card, HandRank } from "./types";

// Все сочетания по 2 индекса из 4 (рука игрока)
const HAND_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [0, 2], [0, 3],
  [1, 2], [1, 3],
  [2, 3],
];

// Все сочетания по 3 индекса из 5 (борд)
const BOARD_TRIPLES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1, 2], [0, 1, 3], [0, 1, 4],
  [0, 2, 3], [0, 2, 4], [0, 3, 4],
  [1, 2, 3], [1, 2, 4], [1, 3, 4],
  [2, 3, 4],
];

// Лучшая комбинация игрока по правилу Омахи: ровно 2 карты из руки (4) и
// ровно 3 карты с борда (5). Перебор 6 * 10 = 60 вариантов.
export function bestOmahaHand(hand: Card[], board: Card[]): HandRank {
  if (hand.length !== 4) {
    throw new Error(`Рука Омахи должна содержать 4 карты, получено ${hand.length}`);
  }
  if (board.length !== 5) {
    throw new Error(`Борд должен содержать 5 карт, получено ${board.length}`);
  }

  let best: HandRank | null = null;
  for (const [h1, h2] of HAND_PAIRS) {
    for (const [b1, b2, b3] of BOARD_TRIPLES) {
      const five = [hand[h1], hand[h2], board[b1], board[b2], board[b3]];
      const rank = evaluate5(five);
      if (best === null || compareRanks(rank, best) > 0) {
        best = rank;
      }
    }
  }
  return best as HandRank;
}
