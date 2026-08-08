import { useEffect, useRef, useState } from "react";
import type { ServerMessage, RankingEntry, Screen } from "../types";
import { WS_URL } from "../config";

export function useGameSocket(sessionId: string, playerId: string) {
  const ws = useRef<WebSocket | null>(null);
  const [screen, setScreen] = useState<Screen>("join");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [finishedCount, setFinishedCount] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    const socket = new WebSocket(`${WS_URL}/ws/${sessionId}`);
    ws.current = socket;

    socket.onmessage = (event) => {
      const data: ServerMessage = JSON.parse(event.data);

      switch (data.type) {
        case "player_joined":
          setTotalCount(data.total_count);
          break;
        case "round_started":
          setElapsedMs(0);
          setScreen("timer");
          break;
        case "tick":
          setElapsedMs(data.elapsed_ms);
          break;
        case "progress":
          setFinishedCount(data.finished_count);
          setTotalCount(data.total_count);
          break;
        case "round_finished":
          setRanking(data.ranking);
          setScreen("result");
          break;
      }
    };

    return () => {
      if (socket.readyState === WebSocket.OPEN) socket.close();
    };
  }, [sessionId]);

  function join(name: string) {
    setPlayerName(name);
    ws.current?.send(JSON.stringify({ type: "join", player_id: playerId, name }));
    setScreen("waiting");
  }

  function finish() {
    ws.current?.send(JSON.stringify({ type: "finish", player_id: playerId }));
    setScreen("waitingResults");
  }

  return { screen, elapsedMs, ranking, playerName, totalCount, finishedCount, join, finish };
}