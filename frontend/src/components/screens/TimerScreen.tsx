import { Timer } from "lucide-react";
import { RoundClock } from "../RoundClock";

type Props = { elapsedMs: number; onFinish: () => void };

export function TimerScreen({ elapsedMs, onFinish }: Props) {
  const countingDown = elapsedMs < 0;

  return (
    <div className="card card-navy">
      <span className="card-icon">
        <Timer size={32} color="var(--yellow)" strokeWidth={2.4} aria-hidden="true" />
      </span>
      {countingDown ? (
        <p className="prepare">Prepare-se!</p>
      ) : (
        <p className="lead">Complete o desafio o mais rápido possível!</p>
      )}
      <RoundClock elapsedMs={elapsedMs} />
      <button className="btn btn-yellow btn-block" onClick={onFinish} disabled={countingDown}>
        Finalizar
      </button>
    </div>
  );
}
