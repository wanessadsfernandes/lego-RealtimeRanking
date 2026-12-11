import { formatClock } from "../format";

/** Mostra a contagem regressiva (tempo negativo) ou o cronômetro. */
export function RoundClock({ elapsedMs }: { elapsedMs: number }) {
  if (elapsedMs < 0) {
    return <div className="countdown-display">{Math.ceil(-elapsedMs / 1000)}</div>;
  }
  return <div className="timer-display">{formatClock(elapsedMs)}</div>;
}
