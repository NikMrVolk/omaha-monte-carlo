import { useCallback, useState } from "react";
import type { EquityResponse, SimulateParams } from "../../engine/types";

interface UseEquityResult {
  result: EquityResponse | null;
  loading: boolean;
  error: string | null;
  calculate: (params: SimulateParams) => Promise<void>;
  reset: () => void;
}

export function useEquity(): UseEquityResult {
  const [result, setResult] = useState<EquityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async (params: SimulateParams) => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/equity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Ошибка расчёта");
      setResult(data as EquityResponse);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, calculate, reset };
}
