import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useGameSocket } from "../hooks/useGameSocket";
import { ScanScreen } from "../components/screens/scanScreen";
import { WaitingScreen } from "../components/screens/waitingScreen";
import { TimerScreen } from "../components/screens/timerScreen";
import { WaitingResultsScreen } from "../components/screens/waitingResultsScreen";
import { RankingScreen } from "../components/screens/rankingScreen";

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