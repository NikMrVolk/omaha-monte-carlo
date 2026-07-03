export type Suit = "s" | "h" | "d" | "c";

export type RankChar =
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "T"
  | "J"
  | "Q"
  | "K"
  | "A";

export interface Card {
  rank: number;
  suit: Suit;
}

export type HandRank = number[];

export interface SimulateParams {
  heroHand: string[];
  opponents?: number;
  knownOpponents?: string[][];
  board?: string[];
  iterations?: number;
}

export interface EquityResult {
  wins: number;
  ties: number;
  losses: number;
  iterations: number;
  equity: number;
}

export interface EquityResponse extends EquityResult {
  elapsedMs: number;
}
