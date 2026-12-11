import { formatClock } from "../format";

/** Mostra a contagem regressiva (tempo negativo) ou o cronômetro. */
export function RoundClock({ elapsedMs }: { elapsedMs: number }) {
  if (elapsedMs < 0) {
    const secondsLeft = Math.ceil(-elapsedMs / 1000);
    // A key muda a cada número, reiniciando a animação de entrada.
    return (
      <div key={secondsLeft} className="countdown" aria-live="assertive">
        {secondsLeft}
      </div>
    );
  }
  return <div className="clock">{formatClock(elapsedMs)}</div>;
}
