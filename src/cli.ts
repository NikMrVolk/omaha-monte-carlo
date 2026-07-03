import { simulate } from "./engine/monteCarlo";

interface CliArgs {
  opp: string[];
  hero?: string;
  opponents?: string;
  board?: string;
  iterations?: string;
}

// Простой парсер аргументов вида --key value.
// Поддерживаемые ключи:
//   --hero "As Ah Ks Kh"      рука героя (4 карты)
//   --opponents 2             число случайных оппонентов
//   --opp "Qs Qh Jd Jc"       известная рука оппонента (можно повторять)
//   --board "Ts 9d 2c"        известные карты борда (0..5)
//   --iterations 200000       число симуляций
function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { opp: [] };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    const value = argv[i + 1];
    if (!key || !key.startsWith("--")) continue;
    const name = key.slice(2);
    if (name === "opp") {
      args.opp.push(value);
    } else if (name === "hero" || name === "opponents" || name === "board" || name === "iterations") {
      args[name] = value;
    }
  }
  return args;
}

function toCards(str: string | undefined): string[] {
  if (!str) return [];
  return str.trim().split(/\s+/).filter(Boolean);
}

function formatPercent(x: number): string {
  return `${(x * 100).toFixed(2)}%`;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));

  const heroHand = toCards(args.hero || "As Ah Ks Kh");
  const opponents = args.opponents !== undefined ? parseInt(args.opponents, 10) : 1;
  const knownOpponents = args.opp.map(toCards);
  const board = toCards(args.board || "");
  const iterations = args.iterations !== undefined ? parseInt(args.iterations, 10) : 100000;

  console.log("=== Монте-Карло: Омаха ===");
  console.log("Рука героя:        ", heroHand.join(" "));
  console.log("Случайных оппонентов:", opponents);
  if (knownOpponents.length > 0) {
    knownOpponents.forEach((o, i) => console.log(`Известный оппонент ${i + 1}:`, o.join(" ")));
  }
  console.log("Борд:              ", board.length ? board.join(" ") : "(пусто)");
  console.log("Итераций:          ", iterations);
  console.log("---------------------------");

  const start = Date.now();
  const result = simulate({ heroHand, opponents, knownOpponents, board, iterations });
  const elapsed = ((Date.now() - start) / 1000).toFixed(2);

  console.log("Победы:  ", result.wins, `(${formatPercent(result.wins / result.iterations)})`);
  console.log("Ничьи:   ", result.ties, `(${formatPercent(result.ties / result.iterations)})`);
  console.log("Проигрыши:", result.losses, `(${formatPercent(result.losses / result.iterations)})`);
  console.log("Equity:  ", formatPercent(result.equity));
  console.log(`Время: ${elapsed}s`);
}

main();
