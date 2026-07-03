import { PlayingCard } from "./PlayingCard";
import type { CardValue, Slot } from "../types";

interface OpponentsProps {
  opponents: CardValue[][];
  active: Slot | null;
  onSlotClick: (slot: Slot) => void;
  onRemove: (oppIndex: number) => void;
}

export function Opponents({ opponents, active, onSlotClick, onRemove }: OpponentsProps) {
  return (
    <section className="opponents">
      {opponents.map((opp, oppIndex) => (
        <div className="opp" key={oppIndex}>
          <div className="opp-head">
            <span>Оппонент {oppIndex + 1}</span>
            <button className="remove" onClick={() => onRemove(oppIndex)}>
              {"\u00d7"}
            </button>
          </div>
          <div className="cards">
            {opp.map((card, index) => (
              <PlayingCard
                key={index}
                card={card}
                slot={{ type: "opp", index, oppIndex }}
                active={active}
                onSlotClick={onSlotClick}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
