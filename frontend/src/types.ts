export type RankingEntry = {
  position: number;
  name: string;
  elapsed_ms: number;
};

export type ServerMessage =
  | { type: "player_joined"; name: string; total_count: number }
  | { type: "round_started"; start_timestamp: number }
  | { type: "tick"; elapsed_ms: number }
  | { type: "progress"; finished_count: number; total_count: number }
  | { type: "round_finished"; ranking: RankingEntry[] }
  | { type: "error"; message: string };

export type Screen = "join" | "waiting" | "timer" | "waitingResults" | "result";