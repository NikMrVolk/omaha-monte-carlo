import type { EquityResponse } from "../../engine/types";

interface ResultBarProps {
  result: EquityResponse;
}

export function ResultBar({ result }: ResultBarProps) {
  const { wins, ties, losses, iterations, equity, elapsedMs } = result;
  const winP = (wins / iterations) * 100;
  const tieP = (ties / iterations) * 100;
  const loseP = (losses / iterations) * 100;

  return (
    <section className="result">
      <div className="equity-bar">
        <div className="seg win" style={{ width: `${winP}%` }} />
        <div className="seg tie" style={{ width: `${tieP}%` }} />
        <div className="seg lose" style={{ width: `${loseP}%` }} />
      </div>
      <div className="equity-legend">
        <span className="dot win" /> Победа <b>{winP.toFixed(2)}%</b>
        <span className="dot tie" /> Ничья <b>{tieP.toFixed(2)}%</b>
        <span className="dot lose" /> Проигрыш <b>{loseP.toFixed(2)}%</b>
      </div>
      <div className="equity-meta">
        Equity: {(equity * 100).toFixed(2)}% · итераций:{" "}
        {iterations.toLocaleString("ru-RU")} · время: {(elapsedMs / 1000).toFixed(2)}s
      </div>
    </section>
  );
}
