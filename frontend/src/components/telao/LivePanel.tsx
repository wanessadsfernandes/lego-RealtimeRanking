import { ProgressBar } from "../ProgressBar";
import { RoundClock } from "../RoundClock";

type Props = {
  elapsedMs: number;
  finishedCount: number;
  totalCount: number;
  error: string | null;
  onEnd: () => void;
};

/** Cronômetro grande enquanto a rodada acontece. */
export function LivePanel({ elapsedMs, finishedCount, totalCount, error, onEnd }: Props) {
  return (
    <div className="live">
      <span className="badge badge-live">Rodada em andamento</span>
      {elapsedMs < 0 && <p className="prepare">Prepare-se!</p>}
      <RoundClock elapsedMs={elapsedMs} />
      <p className="progress-label">
        {finishedCount} de {totalCount} terminaram
      </p>
      <ProgressBar value={finishedCount} total={totalCount} />
      {error && <p className="notice">{error}</p>}
      <button className="btn btn-yellow" onClick={onEnd}>
        Encerrar rodada
      </button>
    </div>
  );
}
