import type { PlayerInfo } from "../types";

// Cores das iniciais, em rodízio (todas com contraste para texto branco).
const AVATAR_COLORS = ["#16305F", "#1F7E45", "#B4501A", "#20407F"];

type Props = {
  players: PlayerInfo[];
  /** Jogador a destacar como "você". */
  playerId?: string | null;
};

/** Lista de quem está na sala, com a inicial de cada nome. */
export function PlayerChips({ players, playerId }: Props) {
  return (
    <ul className="chips">
      {players.map((p, i) => {
        const me = p.player_id === playerId;
        return (
          <li key={p.player_id} className={me ? "chip me" : "chip"}>
            <span className="avatar" style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }} aria-hidden="true">
              {p.name.charAt(0).toUpperCase()}
            </span>
            {me ? `${p.name} (você)` : p.name}
          </li>
        );
      })}
    </ul>
  );
}
