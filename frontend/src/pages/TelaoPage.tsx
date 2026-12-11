import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { API_URL } from "../config";
import { useElapsed } from "../hooks/useElapsed";
import { useGameSocket } from "../hooks/useGameSocket";
import { RoundClock } from "../components/RoundClock";
import { MessageScreen } from "../components/screens/MessageScreen";
import { RankingScreen } from "../components/screens/RankingScreen";
import "../styles/telao.css";

/** Tela do professor: cria a sessão, mostra o QR Code e controla a rodada. */
export function TelaoPage() {
  const [sessionId, setSessionId] = useState<string>();
  const [createFailed, setCreateFailed] = useState(false);

  useEffect(() => {
    let ignore = false; // evita criar duas sessões no StrictMode
    fetch(`${API_URL}/api/sessions`, { method: "POST" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ session_id: string }>;
      })
      .then((data) => {
        if (!ignore) setSessionId(data.session_id);
      })
      .catch(() => {
        if (!ignore) setCreateFailed(true);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const { phase, totalCount, finishedCount, startsAt, ranking, error, send } =
    useGameSocket(sessionId);
  const elapsedMs = useElapsed(startsAt, phase === "playing");

  if (createFailed) {
    return (
      <div className="app">
        <MessageScreen
          title="Servidor indisponível"
          message="Não foi possível criar a sessão. Recarregue a página."
        />
      </div>
    );
  }

  if (!sessionId) {
    return <div className="app">Criando sessão...</div>;
  }

  if (phase === "lobby") {
    return (
      <div className="app telao-bg">
        <span className="floating-shape green" />
        <span className="floating-shape orange" />
        <span className="floating-shape navy" />
        <span className="floating-shape green2" />
        <div className="screen screen-cream">
          <h2>Escaneie para jogar</h2>
          <img
            className="qr-code"
            src={`${API_URL}/api/sessions/${sessionId}/qrcode`}
            alt="QR Code para entrar na sessão"
            width={180}
            height={180}
          />
          <p className="session-id">Sessão #{sessionId}</p>
          <p>{totalCount} jogador(es) conectado(s)</p>
          {error && <p className="notice">{error}</p>}
          <button onClick={() => send({ type: "start_round" })} disabled={totalCount === 0}>
            Iniciar para todos ▶
          </button>
        </div>
      </div>
    );
  }

  if (phase === "playing") {
    return (
      <div className="app">
        <div className="screen screen-navy">
          <span className="status-badge">DESAFIO EM ANDAMENTO</span>
          <Timer className="screen-icon" size={32} color="var(--yellow)" strokeWidth={2.2} />
          <RoundClock elapsedMs={elapsedMs} />
          <p>
            {finishedCount} de {totalCount} finalizaram
          </p>
          {error && <p className="notice">{error}</p>}
          <button onClick={() => send({ type: "end_round" })}>Encerrar rodada</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <RankingScreen ranking={ranking} />
    </div>
  );
}
