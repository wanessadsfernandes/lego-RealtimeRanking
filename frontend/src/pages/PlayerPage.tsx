import { useState } from "react";
import { useParams } from "react-router-dom";
import { useElapsed } from "../hooks/useElapsed";
import { useGameSocket } from "../hooks/useGameSocket";
import { Page } from "../components/Page";
import { MessageScreen } from "../components/screens/MessageScreen";
import { RankingScreen } from "../components/screens/RankingScreen";
import { ScanScreen } from "../components/screens/ScanScreen";
import { TimerScreen } from "../components/screens/TimerScreen";
import { WaitingResultsScreen } from "../components/screens/WaitingResultsScreen";
import { WaitingScreen } from "../components/screens/WaitingScreen";

/** Tela do jogador, aberta pelo QR Code. */
export function PlayerPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const {
    connected,
    phase,
    playerId,
    players,
    totalCount,
    finishedCount,
    myElapsedMs,
    startsAt,
    ranking,
    error,
    send,
  } = useGameSocket(sessionId);
  const [finished, setFinished] = useState(false);
  const elapsedMs = useElapsed(startsAt, phase === "playing" && !finished);

  function finish() {
    send({ type: "finish" });
    setFinished(true);
  }

  function renderScreen() {
    if (error) return <MessageScreen title="Ops!" message={error} />;
    if (phase === "finished") return <RankingScreen ranking={ranking} playerId={playerId} />;
    if (!playerId) {
      return phase === "lobby" ? (
        <ScanScreen canJoin={connected} onJoin={(name) => send({ type: "join", name })} />
      ) : (
        <MessageScreen title="A rodada já começou" message="Aguarde a próxima rodada para participar." />
      );
    }
    if (phase === "lobby") return <WaitingScreen players={players} playerId={playerId} />;
    if (finished) {
      return (
        <WaitingResultsScreen myElapsedMs={myElapsedMs} finishedCount={finishedCount} totalCount={totalCount} />
      );
    }
    return <TimerScreen elapsedMs={elapsedMs} onFinish={finish} />;
  }

  return <Page>{renderScreen()}</Page>;
}
