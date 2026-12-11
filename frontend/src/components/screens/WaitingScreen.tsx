import { Hourglass } from "lucide-react";
import { plural } from "../../format";
import type { PlayerInfo } from "../../types";
import { PlayerChips } from "../PlayerChips";

type Props = { players: PlayerInfo[]; playerId: string };

export function WaitingScreen({ players, playerId }: Props) {
  const myName = players.find((p) => p.player_id === playerId)?.name;

  return (
    <div className="card">
      <span className="card-icon">
        <Hourglass size={32} color="var(--yellow-2)" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <h1 className="title">{myName ? `Tudo pronto, ${myName}!` : "Tudo pronto!"}</h1>
      <p className="lead">A rodada começa quando o professor der a largada.</p>
      <span className="badge">{plural(players.length, "jogador", "jogadores")} na sala</span>
      <PlayerChips players={players} playerId={playerId} />
    </div>
  );
}
