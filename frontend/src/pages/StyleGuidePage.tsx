import type { ReactNode } from "react";
import { MessageScreen } from "../components/screens/MessageScreen";
import { RankingScreen } from "../components/screens/RankingScreen";
import { ScanScreen } from "../components/screens/ScanScreen";
import { TimerScreen } from "../components/screens/TimerScreen";
import { WaitingResultsScreen } from "../components/screens/WaitingResultsScreen";
import { WaitingScreen } from "../components/screens/WaitingScreen";
import { IntroPanel } from "../components/telao/IntroPanel";
import { LivePanel } from "../components/telao/LivePanel";
import { LobbyPanel } from "../components/telao/LobbyPanel";
import { ResultsPanel } from "../components/telao/ResultsPanel";
import type { PlayerInfo, RankingEntry } from "../types";
import "../styles/telao.css";

const mockPlayers: PlayerInfo[] = [
  { player_id: "a", name: "Ana" },
  { player_id: "b", name: "Bruno" },
  { player_id: "c", name: "Carla" },
  { player_id: "d", name: "Davi" },
  { player_id: "e", name: "Elisa" },
];

const mockRanking: RankingEntry[] = [
  { position: 1, player_id: "c", name: "Carla", elapsed_ms: 38200 },
  { position: 2, player_id: "a", name: "Ana", elapsed_ms: 44700 },
  { position: 3, player_id: "e", name: "Elisa", elapsed_ms: 51100 },
  { position: 4, player_id: "b", name: "Bruno", elapsed_ms: 62800 },
  { position: 5, player_id: "d", name: "Davi", elapsed_ms: 70400 },
];

const noop = () => {};

/** Vitrine das telas (só em desenvolvimento, em /dev/estilos). */
export function StyleGuidePage() {
  return (
    <div className="page-cream" style={{ display: "flex", flexWrap: "wrap", gap: 32, padding: 32 }}>
      <Preview label="ScanScreen">
        <ScanScreen onJoin={noop} />
      </Preview>
      <Preview label="WaitingScreen">
        <WaitingScreen players={mockPlayers} playerId="a" />
      </Preview>
      <Preview label="TimerScreen (contagem)">
        <TimerScreen elapsedMs={-2400} onFinish={noop} />
      </Preview>
      <Preview label="TimerScreen">
        <TimerScreen elapsedMs={12345} onFinish={noop} />
      </Preview>
      <Preview label="WaitingResultsScreen">
        <WaitingResultsScreen myElapsedMs={44700} finishedCount={2} totalCount={5} />
      </Preview>
      <Preview label="RankingScreen">
        <RankingScreen ranking={mockRanking} playerId="a" />
      </Preview>
      <Preview label="MessageScreen">
        <MessageScreen title="Ops!" message="Sessão não encontrada." />
      </Preview>

      <Preview label="Telão: boas-vindas" width={1100} tone="page-yellow">
        <IntroPanel durationMs={6000} />
      </Preview>
      <Preview label="Telão: sala" width={1180} tone="page-yellow">
        <LobbyPanel sessionId="exemplo" players={mockPlayers} error={null} onStart={noop} />
      </Preview>
      <Preview label="Telão: ao vivo" width={1100} tone="page-navy">
        <LivePanel elapsedMs={23400} finishedCount={2} totalCount={5} error={null} onEnd={noop} />
      </Preview>
      <Preview label="Telão: ranking" width={1100}>
        <ResultsPanel ranking={mockRanking} onNewRound={noop} />
      </Preview>
    </div>
  );
}

type PreviewProps = { label: string; width?: number; tone?: string; children: ReactNode };

function Preview({ label, width = 380, tone, children }: PreviewProps) {
  return (
    <div style={{ width }}>
      <p style={{ fontFamily: "monospace", marginBottom: 16 }}>{label}</p>
      <div className={tone} style={{ padding: tone ? 32 : 0, borderRadius: 24 }}>
        {children}
      </div>
    </div>
  );
}
