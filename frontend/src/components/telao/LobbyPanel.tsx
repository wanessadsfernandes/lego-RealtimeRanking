import { useEffect, useRef } from "react";
import { Users } from "lucide-react";
import { API_URL } from "../../config";
import { plural } from "../../format";
import type { PlayerInfo } from "../../types";
import { PlayerChips } from "../PlayerChips";

/** A partir daqui os nomes ficam menores para caber no painel. */
const CROWDED = 12;

type Props = {
  sessionId: string;
  players: PlayerInfo[];
  error: string | null;
  onStart: () => void;
};

/** QR Code grande e a lista de quem já entrou. */
export function LobbyPanel({ sessionId, players, error, onStart }: Props) {
  const listRef = useRef<HTMLDivElement>(null);

  // Se a lista não couber, mantém à vista quem acabou de entrar.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [players.length]);

  return (
    <div className="lobby">
      <div className="panel qr-panel">
        <img
          src={`${API_URL}/api/sessions/${sessionId}/qrcode`}
          alt="QR Code para entrar na sala"
          width={440}
          height={440}
        />
        <p className="qr-caption">Aponte a câmera do celular</p>
        <p className="qr-session">Sessão #{sessionId}</p>
      </div>

      <div className={players.length > CROWDED ? "panel room-panel crowded" : "panel room-panel"}>
        <div className="room-heading">
          <Users size={32} color="var(--navy)" strokeWidth={2.4} aria-hidden="true" />
          <h1 className="room-title">{plural(players.length, "jogador", "jogadores")} na sala</h1>
        </div>
        <p className="room-lead">Quem entra aparece aqui na hora.</p>
        <div className="room-list" ref={listRef}>
          <PlayerChips players={players} />
        </div>
        {error && <p className="notice">{error}</p>}
        <button className="btn btn-green btn-block" onClick={onStart} disabled={players.length === 0}>
          Iniciar para todos
        </button>
      </div>
    </div>
  );
}
