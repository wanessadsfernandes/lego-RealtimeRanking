import type { ReactNode } from "react";
import { MessageScreen } from "../components/screens/MessageScreen";
import { RankingScreen } from "../components/screens/RankingScreen";
import { ScanScreen } from "../components/screens/ScanScreen";
import { TimerScreen } from "../components/screens/TimerScreen";
import { WaitingResultsScreen } from "../components/screens/WaitingResultsScreen";
import { WaitingScreen } from "../components/screens/WaitingScreen";
import type { RankingEntry } from "../types";

const mockRanking: RankingEntry[] = [
  { position: 1, player_id: "a", name: "Turma A - Equipe Foguete", elapsed_ms: 38200 },
  { position: 2, player_id: "b", name: "Você", elapsed_ms: 44700 },
  { position: 3, player_id: "c", name: "Turma C - Equipe Girassol", elapsed_ms: 51100 },
  { position: 4, player_id: "d", name: "Turma B - Equipe Estrela", elapsed_ms: 62800 },
];

const noop = () => {};

/** Vitrine das telas do jogador (só em desenvolvimento, em /dev/estilos). */
export function StyleGuidePage() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, padding: 24, background: "#eee" }}>
      <Preview label="ScanScreen">
        <ScanScreen onJoin={noop} />
      </Preview>
      <Preview label="WaitingScreen">
        <WaitingScreen totalCount={3} />
      </Preview>
      <Preview label="TimerScreen (contagem)">
        <TimerScreen elapsedMs={-2400} onFinish={noop} />
      </Preview>
      <Preview label="TimerScreen">
        <TimerScreen elapsedMs={12345} onFinish={noop} />
      </Preview>
      <Preview label="WaitingResultsScreen">
        <WaitingResultsScreen finishedCount={2} totalCount={4} />
      </Preview>
      <Preview label="RankingScreen">
        <RankingScreen ranking={mockRanking} playerId="b" />
      </Preview>
      <Preview label="MessageScreen">
        <MessageScreen title="Ops!" message="Sessão não encontrada." />
      </Preview>
    </div>
  );
}

function Preview({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ width: 380 }}>
      <p style={{ fontFamily: "monospace", marginBottom: 8 }}>{label}</p>
      {children}
    </div>
  );
}
