import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useGameSocket } from "../hooks/useGameSocket";
import { ScanScreen } from "../components/scanScreen";
import { WaitingScreen } from "../components/waitingScreen";
import { TimerScreen } from "../components/timerScreen";
import { WaitingResultsScreen } from "../components/waitingResultsScreen";
import { RankingScreen } from "../components/rankingScreen";

export function PlayerPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const playerId = useMemo(() => crypto.randomUUID(), []);

  const { screen, elapsedMs, ranking, playerName, totalCount, finishedCount, join, finish } =
    useGameSocket(sessionId ?? "", playerId);

  if (!sessionId) return <p>Sessão inválida.</p>;

  return (
    <div className="app">
      {screen === "join" && <ScanScreen onJoin={join} />}
      {screen === "waiting" && <WaitingScreen totalCount={totalCount} />}
      {screen === "timer" && <TimerScreen elapsedMs={elapsedMs} onFinish={finish} />}
      {screen === "waitingResults" && (
        <WaitingResultsScreen finishedCount={finishedCount} totalCount={totalCount} />
      )}
      {screen === "result" && <RankingScreen ranking={ranking} playerName={playerName} />}
    </div>
  );
}