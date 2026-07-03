interface ControlsProps {
  randomOpponents: number;
  iterations: number;
  loading: boolean;
  error: string | null;
  onRandomOpponentsChange: (value: number) => void;
  onIterationsChange: (value: number) => void;
  onAddOpponent: () => void;
  onDealRandom: () => void;
  onClear: () => void;
  onCalculate: () => void;
}

export function Controls({
  randomOpponents,
  iterations,
  loading,
  error,
  onRandomOpponentsChange,
  onIterationsChange,
  onAddOpponent,
  onDealRandom,
  onClear,
  onCalculate,
}: ControlsProps) {
  return (
    <aside className="controls">
      <div className="control-group">
        <label>
          Случайных оппонентов: <b>{randomOpponents}</b>
        </label>
        <input
          type="range"
          min={0}
          max={5}
          value={randomOpponents}
          onChange={(e) => onRandomOpponentsChange(parseInt(e.target.value, 10))}
        />
      </div>

      <div className="control-group">
        <label>
          Итераций: <b>{iterations.toLocaleString("ru-RU")}</b>
        </label>
        <input
          type="range"
          min={10000}
          max={500000}
          step={10000}
          value={iterations}
          onChange={(e) => onIterationsChange(parseInt(e.target.value, 10))}
        />
      </div>

      <div className="control-group buttons">
        <button className="btn ghost" onClick={onAddOpponent}>
          + Оппонент с картами
        </button>
        <button className="btn ghost" onClick={onDealRandom}>
          Раздать случайно
        </button>
        <button className="btn ghost" onClick={onClear}>
          Очистить
        </button>
      </div>

      <button className="btn primary" onClick={onCalculate} disabled={loading}>
        {loading ? "Считаем…" : "Рассчитать"}
      </button>
      <div className="hint">{error}</div>
    </aside>
  );
}
