import { Timer } from "lucide-react";
import { RoundClock } from "../RoundClock";

type Props = { elapsedMs: number; onFinish: () => void };

export function TimerScreen({ elapsedMs, onFinish }: Props) {
  const countingDown = elapsedMs < 0;

  return (
    <div className="screen screen-navy">
      <Timer className="screen-icon" size={32} color="var(--yellow)" strokeWidth={2.2} />
      <p>{countingDown ? "Prepare-se!" : "Complete o desafio o mais rápido possível!"}</p>
      <RoundClock elapsedMs={elapsedMs} />
      <button onClick={onFinish} disabled={countingDown}>
        FINALIZAR ✔
      </button>
    </div>
  );
}
