import { useEffect, useRef, useState } from "react";
import type { ServerMessage, RankingEntry } from "../types";
import { WS_URL } from "../config";

export function useTelaoSocket(sessionId: string) {
  const ws = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<"waiting" | "playing" | "result">("waiting");
  const [totalCount, setTotalCount] = useState(0);
  const [finishedCount, setFinishedCount] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [ranking, setRanking] = useState<RankingEntry[]>([]);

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
          setStatus("playing");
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
          setStatus("result");
          break;
      }
    };

    return () => {
      if (socket.readyState === WebSocket.OPEN) socket.close();
    };
  }, [sessionId]);

  function startRound() {
    ws.current?.send(JSON.stringify({ type: "start_round" }));
  }

  function endRound() {
    ws.current?.send(JSON.stringify({ type: "end_round" }));
  }

  return { status, totalCount, finishedCount, elapsedMs, ranking, startRound, endRound };
}