export type CardValue = string | null;

export type SlotType = "hero" | "board" | "opp";

export interface Slot {
  type: SlotType;
  index: number;
  oppIndex?: number;
}

export interface TableState {
  hero: CardValue[];
  board: CardValue[];
  opponents: CardValue[][];
  randomOpponents: number;
  iterations: number;
  active: Slot | null;
}

export function sameSlot(a: Slot | null, b: Slot | null): boolean {
  if (!a || !b) return false;
  return a.type === b.type && a.index === b.index && a.oppIndex === b.oppIndex;
}
