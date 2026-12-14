import { Trophy } from "lucide-react";
import { formatClock } from "../../format";
import type { RankingEntry } from "../../types";

/** A partir daqui a lista fica compacta para caber no telão. */
const CROWDED = 15;

type Props = { ranking: RankingEntry[]; onNewRound: () => void };

/** Pódio com os três primeiros e a lista do restante. */
export function ResultsPanel({ ranking, onNewRound }: Props) {
  const podium = ranking.slice(0, 3);
  const others = ranking.slice(3);

  return (
    <div className={ranking.length > CROWDED ? "results crowded" : "results"}>
      <div className="results-heading">
        <Trophy size={48} color="var(--yellow-2)" strokeWidth={2.2} aria-hidden="true" />
        <h1 className="results-title">Ranking da rodada</h1>
      </div>

      {ranking.length === 0 ? (
        <p className="lead">Ninguém terminou nesta rodada.</p>
      ) : (
        <>
          <ol className="top3">
            {podium.map((r) => (
              <li key={r.player_id} className={`top-card pos-${r.position}`}>
                <span className="top-pos">{r.position}</span>
                <span className="top-name">{r.name}</span>
                <span className="top-time">{formatClock(r.elapsed_ms)}</span>
              </li>
            ))}
          </ol>
          {others.length > 0 && (
            <ol className="others" start={4}>
              {others.map((r) => (
                <li key={r.player_id}>
                  <span className="rank-pos">{r.position}</span>
                  <span className="rank-name">{r.name}</span>
                  <span className="rank-time">{formatClock(r.elapsed_ms)}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      <button className="btn btn-navy" onClick={onNewRound}>
        Nova rodada
      </button>
    </div>
  );
}
