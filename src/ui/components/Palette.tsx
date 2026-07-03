import { RANKS, SUITS, SUIT_SYMBOL, suitClass } from "../constants";

interface PaletteProps {
  usedCards: Set<string>;
  hint: string;
  onPick: (card: string) => void;
}

export function Palette({ usedCards, hint, onPick }: PaletteProps) {
  return (
    <section className="palette">
      <div className="palette-head">
        <span>{hint}</span>
      </div>
      <div className="palette-grid">
        {SUITS.map((suit) =>
          RANKS.map((rank) => {
            const card = rank + suit;
            const used = usedCards.has(card);
            return (
              <div
                key={card}
                className={`pcard ${suitClass(suit)}${used ? " used" : ""}`}
                onClick={() => onPick(card)}
              >
                {rank}
                {SUIT_SYMBOL[suit]}
              </div>
            );
          }),
        )}
      </div>
    </section>
  );
}
