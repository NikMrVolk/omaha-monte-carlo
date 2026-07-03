import { createDeck, removeCards, shuffle } from "./deck";
import { parseCards } from "./card";
import { bestOmahaHand } from "./omaha";
import { compareRanks } from "./handEvaluator";
import type { Card, EquityResult, SimulateParams } from "./types";

// Запускает симуляцию Монте-Карло для оценки equity руки героя в Омахе.
//
// Параметры (объект):
//   heroHand       — 4 карты героя (строки, напр. ['As','Ah','Ks','Kh'])
//   opponents      — число оппонентов со случайными картами (по умолчанию 1)
//   knownOpponents — массив известных рук оппонентов (каждая по 4 строки), опционально
//   board          — известные карты борда 0..5 (строки), опционально
//   iterations     — число симуляций (по умолчанию 100000)
//
// Возвращает { wins, ties, losses, iterations, equity }.
export function simulate({
  heroHand,
  opponents = 1,
  knownOpponents = [],
  board = [],
  iterations = 100000,
}: SimulateParams): EquityResult {
  const hero = parseCards(heroHand);
  const knownOpps = knownOpponents.map(parseCards);
  const knownBoard = parseCards(board);

  if (hero.length !== 4) {
    throw new Error("Рука героя должна содержать ровно 4 карты");
  }
  for (const opp of knownOpps) {
    if (opp.length !== 4) {
      throw new Error("Каждая известная рука оппонента должна содержать 4 карты");
    }
  }
  if (knownBoard.length > 5) {
    throw new Error("Борд не может содержать больше 5 карт");
  }

  // Общее число оппонентов = известные + случайные
  const totalOpponents = knownOpps.length + opponents;
  if (totalOpponents < 1) {
    throw new Error("Должен быть хотя бы один оппонент");
  }

  // Карты, которые уже выведены из колоды
  const dead: Card[] = [...hero, ...knownOpps.flat(), ...knownBoard];

  let wins = 0;
  let ties = 0;
  let losses = 0;

  for (let it = 0; it < iterations; it++) {
    const deck = shuffle(removeCards(createDeck(), dead));
    let idx = 0;

    // Дораздаём случайным оппонентам по 4 карты
    const randomOpps: Card[][] = [];
    for (let o = 0; o < opponents; o++) {
      randomOpps.push(deck.slice(idx, idx + 4));
      idx += 4;
    }

    // Дополняем борд до 5 карт
    const fullBoard = knownBoard.concat(deck.slice(idx, idx + (5 - knownBoard.length)));
    idx += 5 - knownBoard.length;

    const heroRank = bestOmahaHand(hero, fullBoard);

    // Лучшая рука среди всех оппонентов и сравнение с героем
    let heroBeatsAll = true;
    let tieWithBest = false;

    const allOpps = knownOpps.concat(randomOpps);
    for (const opp of allOpps) {
      const oppRank = bestOmahaHand(opp, fullBoard);
      const cmp = compareRanks(heroRank, oppRank);
      if (cmp < 0) {
        heroBeatsAll = false;
        tieWithBest = false;
        break;
      } else if (cmp === 0) {
        tieWithBest = true;
      }
    }

    if (!heroBeatsAll) {
      losses++;
    } else if (tieWithBest) {
      ties++;
    } else {
      wins++;
    }
  }

  // Equity: победа = 1, ничья = доля от пота. Для простоты ничья ~ 0.5
  // (точная доля зависит от числа участников ничьей; используем приближение).
  const equity = (wins + ties * 0.5) / iterations;

  return { wins, ties, losses, iterations, equity };
}
