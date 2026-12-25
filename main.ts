// BotArena: deterministic bidding duel + leaderboard aggregation
export type Strategy = "aggressive" | "balanced" | "conservative";
export interface Bot { name: string; strategy: Strategy }
export interface Round { order: number; value: number; winner: string; bid: number; profit: number }
const MULTIPLIER: Record<Strategy, number> = { aggressive: 0.75, balanced: 0.9, conservative: 1.05 };
export function rng(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
}
export function bid(bot: Bot, value: number, rand: () => number): number {
  return Math.round(value * MULTIPLIER[bot.strategy] * (0.95 + rand() * 0.1));
}
export function duel(a: Bot, b: Bot, seed = 42, orders = 20): Round[] {
  const rand = rng(seed); const rounds: Round[] = [];
  for (let order = 1; order <= orders; order++) {
    const value = 50 + Math.floor(rand() * 100);
    const bidA = bid(a, value, rand); const bidB = bid(b, value, rand);
    const winner = bidA <= bidB ? a : b; const winningBid = Math.min(bidA, bidB);
    rounds.push({ order, value, winner: winner.name, bid: winningBid, profit: value - winningBid });
  }
  return rounds;
}
export function leaderboard(rounds: Round[]) {
  const totals = new Map<string, { name: string; wins: number; profit: number }>();
  for (const r of rounds) { const t = totals.get(r.winner) ?? { name: r.winner, wins: 0, profit: 0 }; t.wins++; t.profit += r.profit; totals.set(r.winner, t); }
  return [...totals.values()].sort((x, y) => y.profit - x.profit || y.wins - x.wins);
}
console.log(leaderboard(duel({ name: "Alpha", strategy: "aggressive" }, { name: "Beta", strategy: "balanced" })));
