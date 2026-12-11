/** 83456 → "01:23.4" */
export function formatClock(ms: number): string {
  const total = Math.max(0, ms) / 1000;
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = Math.floor(total % 60).toString().padStart(2, "0");
  const d = Math.floor((total * 10) % 10);
  return `${m}:${s}.${d}`;
}

/** (1, "jogador", "jogadores") → "1 jogador" */
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
