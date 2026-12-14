export type PlayerInfo = {
  player_id: string;
  name: string;
};

export type RankingEntry = PlayerInfo & {
  position: number;
  elapsed_ms: number;
};

export type Phase = "lobby" | "playing" | "finished";

/** Mensagens enviadas pelo servidor via WebSocket. */
export type ServerMessage =
  | { type: "joined"; player_id: string }
  | { type: "lobby"; total_count: number; players: PlayerInfo[] }
  | { type: "round_started"; countdown_ms: number }
  | { type: "finished"; elapsed_ms: number }
  | { type: "progress"; finished_count: number; total_count: number }
  | { type: "round_finished"; ranking: RankingEntry[] }
  | { type: "error"; message: string };

/** Mensagens enviadas ao servidor via WebSocket. */
export type ClientMessage =
  | { type: "join"; name: string }
  | { type: "finish" }
  | { type: "start_round" }
  | { type: "end_round" };
