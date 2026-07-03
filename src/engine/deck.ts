import { RANKS, SUITS, parseCard, cardToString } from "./card";
import type { Card } from "./types";

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const r of RANKS) {
    for (const s of SUITS) {
      deck.push(parseCard(`${r}${s}`));
    }
  }
  return deck; // 52 карты
}

// Возвращает колоду без указанных карт (excluded — массив объектов карт)
export function removeCards(deck: Card[], excluded: Card[]): Card[] {
  const used = new Set(excluded.map(cardToString));
  return deck.filter((card) => !used.has(cardToString(card)));
}

// Перемешивание на месте (Фишер–Йейтс)
export function shuffle(deck: Card[]): Card[] {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
