import { Trophy } from "lucide-react";
import { formatSeconds } from "../../format";
import type { RankingEntry } from "../../types";

// Ouro, prata e bronze; do 4º lugar em diante, azul.
const BADGE_COLORS = ["#F0A400", "#9AA6BE", "#C9782F"];
const DEFAULT_BADGE_COLOR = "#16305F";

type Props = {
  ranking: RankingEntry[];
  /** Jogador a destacar na lista (ausente no telão). */
  playerId?: string | null;
};

export function RankingScreen({ ranking, playerId }: Props) {
  const me = ranking.find((r) => r.player_id === playerId);

  return (
    <div className="screen screen-cream">
      <Trophy className="screen-icon" size={30} color="var(--yellow-2)" strokeWidth={2.2} />
      <h2>Ranking do Desafio</h2>
      {me && <p>Você ficou em {me.position}º lugar!</p>}
      {ranking.length === 0 && <p>Ninguém finalizou nesta rodada.</p>}
      <ol className="rank-list">
        {ranking.map((r) => (
          <li key={r.player_id} className={r === me ? "me" : undefined}>
            <span
              className="rank-badge"
              style={{ background: BADGE_COLORS[r.position - 1] ?? DEFAULT_BADGE_COLOR }}
            >
              {r.position}
            </span>
            <span className="rank-name">{r.name}</span>
            <span className="rank-time">{formatSeconds(r.elapsed_ms)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
