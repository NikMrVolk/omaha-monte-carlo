import type { Card, Suit } from "./types";

export const RANKS = "23456789TJQKA";
export const SUITS = "shdc";

const RANK_TO_VALUE: Record<string, number> = {};
for (let i = 0; i < RANKS.length; i++) {
  RANK_TO_VALUE[RANKS[i]] = i + 2; // '2'->2 ... 'A'->14
}

export function parseCard(str: string): Card {
  if (typeof str !== "string" || str.length !== 2) {
    throw new Error(`Некорректная карта: "${str}"`);
  }
  const rankChar = str[0].toUpperCase();
  const suitChar = str[1].toLowerCase();

  if (!(rankChar in RANK_TO_VALUE)) {
    throw new Error(`Неизвестный ранг: "${str}"`);
  }
  if (!SUITS.includes(suitChar)) {
    throw new Error(`Неизвестная масть: "${str}"`);
  }
  return { rank: RANK_TO_VALUE[rankChar], suit: suitChar as Suit };
}

export function parseCards(arr: string[]): Card[] {
  return arr.map(parseCard);
}

export function cardToString(card: Card): string {
  const rankChar = RANKS[card.rank - 2];
  return `${rankChar}${card.suit}`;
}
