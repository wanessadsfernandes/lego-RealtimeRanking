import { useCallback, useEffect, useRef, useState } from "react";
import { WS_URL } from "../config";
import type { ClientMessage, Phase, RankingEntry, ServerMessage } from "../types";

/** Conecta à sessão e acompanha o estado da rodada. Usado pelo telão e pelos jogadores. */
export function useGameSocket(sessionId: string | undefined) {
  const socketRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [phase, setPhase] = useState<Phase>("lobby");
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [finishedCount, setFinishedCount] = useState(0);
  // Instante (performance.now) em que o cronômetro começa, já descontada a contagem regressiva.
  const [startsAt, setStartsAt] = useState<number | null>(null);
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    const socket = new WebSocket(`${WS_URL}/ws/${sessionId}`);
    socketRef.current = socket;

    socket.onopen = () => setConnected(true);
    socket.onmessage = (event) => {
      const msg: ServerMessage = JSON.parse(event.data);
      switch (msg.type) {
        case "joined":
          setPlayerId(msg.player_id);
          break;
        case "lobby":
          setTotalCount(msg.total_count);
          break;
        case "round_started":
          setStartsAt(performance.now() + msg.countdown_ms);
          setPhase("playing");
          break;
        case "progress":
          setFinishedCount(msg.finished_count);
          setTotalCount(msg.total_count);
          break;
        case "round_finished":
          setRanking(msg.ranking);
          setPhase("finished");
          break;
        case "error":
          setError(msg.message);
          break;
      }
    };

    socket.onclose = () => {
      setConnected(false);
      setError((current) => current ?? "Conexão com o servidor perdida. Recarregue a página.");
    };

    return () => {
      socket.onclose = null;
      socket.close();
    };
  }, [sessionId]);

  const send = useCallback((msg: ClientMessage) => {
    const socket = socketRef.current;
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(msg));
  }, []);

  return { connected, phase, playerId, totalCount, finishedCount, startsAt, ranking, error, send };
}
