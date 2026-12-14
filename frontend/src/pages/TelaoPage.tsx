import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { useElapsed } from "../hooks/useElapsed";
import { useGameSocket } from "../hooks/useGameSocket";
import { Page } from "../components/Page";
import { MessageScreen } from "../components/screens/MessageScreen";
import { IntroPanel } from "../components/telao/IntroPanel";
import { LivePanel } from "../components/telao/LivePanel";
import { LobbyPanel } from "../components/telao/LobbyPanel";
import { ResultsPanel } from "../components/telao/ResultsPanel";
import "../styles/telao.css";

/** Quanto tempo as instruções ficam na tela antes do QR Code. */
const INTRO_MS = 6000;

/** Tela do professor: cria a sessão, mostra o QR Code e controla a rodada. */
export function TelaoPage() {
  const [sessionId, setSessionId] = useState<string>();
  const [createFailed, setCreateFailed] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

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

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), INTRO_MS);
    return () => clearTimeout(timer);
  }, []);

  const { phase, players, finishedCount, totalCount, startsAt, ranking, error, send } =
    useGameSocket(sessionId);
  const elapsedMs = useElapsed(startsAt, phase === "playing");

  if (createFailed) {
    return (
      <Page large>
        <MessageScreen
          title="Servidor indisponível"
          message="Não foi possível criar a sessão. Confira se o backend está no ar e recarregue a página."
        />
      </Page>
    );
  }

  // As instruções seguram a tela enquanto a sessão é criada.
  if (showIntro || !sessionId) {
    return (
      <Page tone="yellow" large>
        <IntroPanel durationMs={INTRO_MS} />
      </Page>
    );
  }

  if (phase === "lobby") {
    return (
      <Page tone="yellow" large>
        <LobbyPanel
          sessionId={sessionId}
          players={players}
          error={error}
          onStart={() => send({ type: "start_round" })}
        />
      </Page>
    );
  }

  if (phase === "playing") {
    return (
      <Page tone="navy" large>
        <LivePanel
          elapsedMs={elapsedMs}
          finishedCount={finishedCount}
          totalCount={totalCount}
          error={error}
          onEnd={() => send({ type: "end_round" })}
        />
      </Page>
    );
  }

  return (
    <Page large>
      <ResultsPanel ranking={ranking} onNewRound={() => window.location.reload()} />
    </Page>
  );
}
