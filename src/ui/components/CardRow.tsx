import { PlayingCard } from "./PlayingCard";
import type { CardValue, Slot, SlotType } from "../types";

interface CardRowProps {
  cards: CardValue[];
  type: SlotType;
  active: Slot | null;
  onSlotClick: (slot: Slot) => void;
}

export function CardRow({ cards, type, active, onSlotClick }: CardRowProps) {
  return (
    <div className="cards">
      {cards.map((card, index) => (
        <PlayingCard
          key={index}
          card={card}
          slot={{ type, index }}
          active={active}
          onSlotClick={onSlotClick}
        />
      ))}
    </div>
  );
}
