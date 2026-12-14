import { Flag } from "lucide-react";
import { formatClock } from "../../format";
import { ProgressBar } from "../ProgressBar";

type Props = {
  /** Tempo oficial do jogador; nulo até o servidor confirmar. */
  myElapsedMs: number | null;
  finishedCount: number;
  totalCount: number;
};

export function WaitingResultsScreen({ myElapsedMs, finishedCount, totalCount }: Props) {
  return (
    <div className="card">
      <span className="card-icon">
        <Flag size={32} color="var(--orange)" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <h1 className="title">Você terminou!</h1>

      <div className="time-box">
        <p className="time-box-label">Seu tempo</p>
        <p className="time-box-value">{myElapsedMs === null ? "--:--.-" : formatClock(myElapsedMs)}</p>
      </div>

      <p className="progress-label">
        {finishedCount} de {totalCount} finalizaram
      </p>
      <ProgressBar value={finishedCount} total={totalCount} />
      <p className="hint">O ranking aparece assim que todos terminarem.</p>
    </div>
  );
}
