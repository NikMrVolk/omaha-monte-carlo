import { SUIT_SYMBOL, suitClass } from "../constants";
import { sameSlot, type CardValue, type Slot } from "../types";

interface PlayingCardProps {
  card: CardValue;
  slot: Slot;
  active: Slot | null;
  onSlotClick: (slot: Slot) => void;
}

export function PlayingCard({ card, slot, active, onSlotClick }: PlayingCardProps) {
  const isActive = sameSlot(slot, active);

  if (!card) {
    return (
      <div
        className={`card empty${isActive ? " active" : ""}`}
        onClick={() => onSlotClick(slot)}
      >
        +
      </div>
    );
  }

  const rank = card[0];
  const suit = card[1];
  const symbol = SUIT_SYMBOL[suit];

  return (
    <div
      className={`card ${suitClass(suit)}${isActive ? " active" : ""}`}
      onClick={() => onSlotClick(slot)}
    >
      <div className="rank-top">{rank}{symbol}</div>
      <div className="suit-big">{symbol}</div>
      <div className="rank-bot">{rank}{symbol}</div>
    </div>
  );
}
