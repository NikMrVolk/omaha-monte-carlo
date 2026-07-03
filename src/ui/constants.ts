export const RANKS = ["A", "K", "Q", "J", "T", "9", "8", "7", "6", "5", "4", "3", "2"] as const;
export const SUITS = ["s", "h", "d", "c"] as const;

export const SUIT_SYMBOL: Record<string, string> = {
  s: "\u2660",
  h: "\u2665",
  d: "\u2666",
  c: "\u2663",
};

const RED_SUITS = new Set(["h", "d"]);

export function suitClass(suit: string): "red" | "black" {
  return RED_SUITS.has(suit) ? "red" : "black";
}
