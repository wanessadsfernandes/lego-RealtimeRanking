import { useEffect, useState } from "react";
import { useTelaoSocket } from "../hooks/useTelaoSocket";
import { RankingScreen } from "../components/rankingScreen";
import { API_URL } from "../config";

export function TelaoPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/sessions`, { method: "POST" })
      .then((res) => res.json())
      .then((data) => setSessionId(data.session_id));
  }, []);

  const { status, totalCount, finishedCount, elapsedMs, ranking, startRound, endRound } =
    useTelaoSocket(sessionId ?? "");

  if (!sessionId) return <p>Criando sessão...</p>;

  if (status === "waiting") {
    return (
      <div className="telao-yellow-bg">
        <div className="screen">
          <h2>Escaneie para jogar</h2>
          <img src={`${API_URL}/api/sessions/${sessionId}/qrcode`} alt="QR Code" width={180} />
          <p className="debug-session">Sessão #{sessionId}</p>
          <p style={{ fontWeight: 800, color: "var(--navy)", marginTop: 12 }}>
            {totalCount} jogador(es) conectado(s)
          </p>
          <button onClick={startRound} disabled={totalCount === 0}>
            Iniciar para todos ▶
          </button>
        </div>
      </div>
    );
  }

  if (status === "playing") {
    return (
      <div className="app">
        <div className="screen screen-navy">
          <p>Desafio em andamento!</p>
          <div className="timer-display">{(elapsedMs / 1000).toFixed(1)}s</div>
          <p style={{ color: "#C9D6EE" }}>{finishedCount} de {totalCount} finalizaram</p>
          <button onClick={endRound}>Encerrar rodada</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <RankingScreen ranking={ranking} playerName="" />
    </div>
  );
}