import { Trophy } from "lucide-react";
import type { RankingEntry } from "../../types";
import "../style/rankingScreen.css";
import { Footer } from "../footer";

type Props = { ranking: RankingEntry[]; playerName: string };

const BADGE_COLORS = ["#F0A400", "#9AA6BE", "#C9782F", "#16305F", "#16305F"];

export function RankingScreen({ ranking, playerName }: Props) {
  const myPosition = ranking.find((r) => r.name === playerName)?.position;

  return (
    <div className="screen screen-cream">
      <Trophy size={30} color="var(--yellow-2)" strokeWidth={2.2} style={{ marginBottom: 6 }} />
      <h2>Ranking do Desafio</h2>
      {myPosition && <p>Você ficou em {myPosition}º lugar!</p>}
      <ul className="rank-list">
        {ranking.map((r, index) => (
          <li key={r.position} className={r.name === playerName ? "me" : ""}>
            <span className="rank-badge" style={{ background: BADGE_COLORS[index] ?? "#7C8FBC" }}>
              {r.position}
            </span>
            <span className="rank-name">{r.name}</span>
            <span className="rank-time">{(r.elapsed_ms / 1000).toFixed(1)}s</span>
          </li>
        ))}
      </ul>
      <Footer theme="dark" />
    </div>
  );
}