import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import type { Request, Response } from "express";
import { simulate } from "../src/engine/monteCarlo";
import type { SimulateParams } from "../src/engine/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

app.use(express.json());

// POST /api/equity
// Тело запроса:
//   { heroHand: ["As","Ah","Ks","Kh"], opponents: 2,
//     knownOpponents: [["Qs","Qh","Jd","Jc"]], board: ["Ts","9d","2c"],
//     iterations: 100000 }
app.post("/api/equity", (req: Request, res: Response) => {
  try {
    const {
      heroHand = [],
      opponents = 1,
      knownOpponents = [],
      board = [],
      iterations = 100000,
    } = (req.body ?? {}) as SimulateParams;

    const safeIterations = Math.min(
      Math.max(parseInt(String(iterations), 10) || 0, 1000),
      500000,
    );

    const start = Date.now();
    const result = simulate({
      heroHand,
      opponents: parseInt(String(opponents), 10) || 0,
      knownOpponents,
      board,
      iterations: safeIterations,
    });
    const elapsedMs = Date.now() - start;

    res.json({ ...result, elapsedMs });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// В продакшене Express раздаёт собранный фронт из dist/client
if (isProd) {
  const clientDir = path.join(__dirname, "..", "dist", "client");
  app.use(express.static(clientDir));
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(clientDir, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
