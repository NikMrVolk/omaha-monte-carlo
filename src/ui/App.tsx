import { useMemo, useState } from "react";
import { RANKS, SUITS } from "./constants";
import type { CardValue, Slot } from "./types";
import { useEquity } from "./hooks/useEquity";
import { CardRow } from "./components/CardRow";
import { Opponents } from "./components/Opponents";
import { Palette } from "./components/Palette";
import { Controls } from "./components/Controls";
import { ResultBar } from "./components/ResultBar";

const EMPTY_HERO = (): CardValue[] => [null, null, null, null];
const EMPTY_BOARD = (): CardValue[] => [null, null, null, null, null];
const EMPTY_OPP = (): CardValue[] => [null, null, null, null];

export default function App() {
  const [hero, setHero] = useState<CardValue[]>(EMPTY_HERO);
  const [board, setBoard] = useState<CardValue[]>(EMPTY_BOARD);
  const [opponents, setOpponents] = useState<CardValue[][]>([]);
  const [randomOpponents, setRandomOpponents] = useState(1);
  const [iterations, setIterations] = useState(100000);
  const [active, setActive] = useState<Slot | null>(null);

  const { result, loading, error, calculate, reset } = useEquity();
  const [validationError, setValidationError] = useState<string | null>(null);

  const usedCards = useMemo(() => {
    const set = new Set<string>();
    hero.forEach((c) => c && set.add(c));
    board.forEach((c) => c && set.add(c));
    opponents.forEach((opp) => opp.forEach((c) => c && set.add(c)));
    return set;
  }, [hero, board, opponents]);

  function getSlotValue(slot: Slot): CardValue {
    if (slot.type === "hero") return hero[slot.index];
    if (slot.type === "board") return board[slot.index];
    if (slot.type === "opp" && slot.oppIndex !== undefined) {
      return opponents[slot.oppIndex][slot.index];
    }
    return null;
  }

  function setSlotValue(slot: Slot, value: CardValue) {
    if (slot.type === "hero") {
      setHero((prev) => prev.map((c, i) => (i === slot.index ? value : c)));
    } else if (slot.type === "board") {
      setBoard((prev) => prev.map((c, i) => (i === slot.index ? value : c)));
    } else if (slot.type === "opp" && slot.oppIndex !== undefined) {
      setOpponents((prev) =>
        prev.map((opp, oi) =>
          oi === slot.oppIndex ? opp.map((c, i) => (i === slot.index ? value : c)) : opp,
        ),
      );
    }
  }

  function nextEmptySlot(): Slot | null {
    for (let i = 0; i < 4; i++) if (!hero[i]) return { type: "hero", index: i };
    for (let o = 0; o < opponents.length; o++) {
      for (let i = 0; i < 4; i++) {
        if (!opponents[o][i]) return { type: "opp", index: i, oppIndex: o };
      }
    }
    for (let i = 0; i < 5; i++) if (!board[i]) return { type: "board", index: i };
    return null;
  }

  function onSlotClick(slot: Slot) {
    const val = getSlotValue(slot);
    if (val) {
      setSlotValue(slot, null);
    }
    setActive(slot);
  }

  function onPaletteClick(card: string) {
    let target = active;
    if (!target) {
      target = nextEmptySlot();
      if (!target) return;
    }
    if (usedCards.has(card)) return;
    setSlotValue(target, card);
    setActive(nextEmptySlotAfter(target, card));
  }

  // Вычисляет следующий пустой слот с учётом только что заполненного слота
  function nextEmptySlotAfter(filled: Slot, card: string): Slot | null {
    const heroNext = filled.type === "hero"
      ? hero.map((c, i) => (i === filled.index ? card : c))
      : hero;
    const boardNext = filled.type === "board"
      ? board.map((c, i) => (i === filled.index ? card : c))
      : board;
    const oppNext = filled.type === "opp" && filled.oppIndex !== undefined
      ? opponents.map((opp, oi) =>
          oi === filled.oppIndex ? opp.map((c, i) => (i === filled.index ? card : c)) : opp,
        )
      : opponents;

    for (let i = 0; i < 4; i++) if (!heroNext[i]) return { type: "hero", index: i };
    for (let o = 0; o < oppNext.length; o++) {
      for (let i = 0; i < 4; i++) {
        if (!oppNext[o][i]) return { type: "opp", index: i, oppIndex: o };
      }
    }
    for (let i = 0; i < 5; i++) if (!boardNext[i]) return { type: "board", index: i };
    return null;
  }

  function clearAll() {
    setHero(EMPTY_HERO());
    setBoard(EMPTY_BOARD());
    setOpponents([]);
    setActive(null);
    setValidationError(null);
    reset();
  }

  function dealRandom() {
    const all: string[] = [];
    for (const r of RANKS) for (const s of SUITS) all.push(r + s);
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    setHero(all.slice(0, 4));
    setBoard(EMPTY_BOARD());
    setOpponents([]);
    setActive(null);
    setValidationError(null);
    reset();
  }

  function addOpponent() {
    setOpponents((prev) => (prev.length >= 5 ? prev : [...prev, EMPTY_OPP()]));
  }

  function removeOpponent(oppIndex: number) {
    setOpponents((prev) => prev.filter((_, i) => i !== oppIndex));
    setActive(null);
  }

  function onCalculate() {
    const heroHand = hero.filter(Boolean) as string[];
    if (heroHand.length !== 4) {
      setValidationError("Заполните все 4 карты вашей руки.");
      return;
    }
    const knownOpponents: string[][] = [];
    for (let i = 0; i < opponents.length; i++) {
      const opp = opponents[i].filter(Boolean) as string[];
      if (opp.length !== 4) {
        setValidationError(`Оппонент ${i + 1}: заполните все 4 карты или удалите его.`);
        return;
      }
      knownOpponents.push(opp);
    }
    if (randomOpponents + knownOpponents.length < 1) {
      setValidationError("Нужен хотя бы один оппонент.");
      return;
    }

    setValidationError(null);
    void calculate({
      heroHand,
      opponents: randomOpponents,
      knownOpponents,
      board: board.filter(Boolean) as string[],
      iterations,
    });
  }

  const paletteHint = active
    ? "Слот выбран — кликните карту в палитре"
    : "Кликните пустой слот, затем карту";

  const randomInfo =
    randomOpponents > 0
      ? `+ ${randomOpponents} случайн${
          randomOpponents === 1 ? "ый оппонент" : "ых оппонента(ов)"
        } со скрытыми картами`
      : "";

  return (
    <>
      <header className="topbar">
        <h1>Омаха · Монте-Карло</h1>
        <p className="subtitle">Оценка вероятности выигрыша случайной симуляцией</p>
      </header>

      <main className="table-wrap">
        <div className="felt">
          <Opponents
            opponents={opponents}
            active={active}
            onSlotClick={onSlotClick}
            onRemove={removeOpponent}
          />

          <section className="board-area">
            <div className="label">Борд</div>
            <CardRow cards={board} type="board" active={active} onSlotClick={onSlotClick} />
          </section>

          <div className="random-info">{randomInfo}</div>

          <section className="hero-area">
            <div className="label">Ваша рука</div>
            <CardRow cards={hero} type="hero" active={active} onSlotClick={onSlotClick} />
          </section>
        </div>

        {result && <ResultBar result={result} />}
      </main>

      <Controls
        randomOpponents={randomOpponents}
        iterations={iterations}
        loading={loading}
        error={validationError ?? error}
        onRandomOpponentsChange={setRandomOpponents}
        onIterationsChange={setIterations}
        onAddOpponent={addOpponent}
        onDealRandom={dealRandom}
        onClear={clearAll}
        onCalculate={onCalculate}
      />

      <Palette usedCards={usedCards} hint={paletteHint} onPick={onPaletteClick} />
    </>
  );
}
