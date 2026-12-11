import { Trophy } from "lucide-react";
import { formatClock } from "../../format";
import type { RankingEntry } from "../../types";

type Props = {
  ranking: RankingEntry[];
  /** Jogador a destacar na lista. */
  playerId?: string | null;
};

export function RankingScreen({ ranking, playerId }: Props) {
  const me = ranking.find((r) => r.player_id === playerId);

  return (
    <div className="card">
      <Trophy size={36} color="var(--yellow-2)" strokeWidth={2.2} aria-hidden="true" style={{ marginBottom: 8 }} />
      <h1 className="title" style={{ marginBottom: 18 }}>
        {me ? `Você ficou em ${me.position}º lugar!` : "Ranking da rodada"}
      </h1>
      {ranking.length === 0 ? (
        <p className="lead">Ninguém terminou nesta rodada.</p>
      ) : (
        <ol className="rank-list">
          {ranking.map((r) => (
            <li key={r.player_id} className={r === me ? "me" : undefined}>
              <span className={`rank-pos pos-${r.position}`}>{r.position}</span>
              <span className="rank-name">{r === me ? `${r.name} (você)` : r.name}</span>
              <span className="rank-time">{formatClock(r.elapsed_ms)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
