/** 83456 → "01:23.4" */
export function formatClock(ms: number): string {
  const total = Math.max(0, ms) / 1000;
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = Math.floor(total % 60).toString().padStart(2, "0");
  const d = Math.floor((total * 10) % 10);
  return `${m}:${s}.${d}`;
}

/** 44700 → "44.7s" */
export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}
