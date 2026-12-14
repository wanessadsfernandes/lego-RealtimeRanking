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

const NAMES = ["Ana", "Bruno", "Carla", "Davi", "Elisa", "Felipe", "Gabi", "Heitor", "Isabela", "João Pedro"];

/** Jogadores de exemplo; a quantidade vem de ?jogadores=N (padrão 5). */
function mockPlayers(count: number): PlayerInfo[] {
  return Array.from({ length: count }, (_, i) => ({
    player_id: String(i),
    name: i < NAMES.length ? NAMES[i] : `Jogador ${i + 1}`,
  }));
}

function mockRanking(players: PlayerInfo[]): RankingEntry[] {
  return players.map((p, i) => ({ ...p, position: i + 1, elapsed_ms: 38200 + i * 4130 }));
}

const noop = () => {};

/** Vitrine das telas (só em desenvolvimento, em /dev/estilos). */
export function StyleGuidePage() {
  const count = Number(new URLSearchParams(window.location.search).get("jogadores") ?? 5);
  const players = mockPlayers(Number.isFinite(count) ? count : 5);
  const ranking = mockRanking(players);

  return (
    <div className="page-cream" style={{ display: "flex", flexWrap: "wrap", gap: 32, padding: 32 }}>
      <Preview label="ScanScreen">
        <ScanScreen onJoin={noop} />
      </Preview>
      <Preview label="WaitingScreen">
        <WaitingScreen players={players} playerId="1" />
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
        <RankingScreen ranking={ranking} playerId="1" />
      </Preview>
      <Preview label="MessageScreen">
        <MessageScreen title="Ops!" message="Sessão não encontrada." />
      </Preview>

      <Preview label="Telão: boas-vindas" width={1100} tone="page-yellow">
        <IntroPanel durationMs={6000} />
      </Preview>
      <Preview label="Telão: sala" width={1240} tone="page-yellow">
        <LobbyPanel sessionId="exemplo" players={players} error={null} onStart={noop} />
      </Preview>
      <Preview label="Telão: ao vivo" width={1100} tone="page-navy">
        <LivePanel elapsedMs={23400} finishedCount={Math.min(2, players.length)} totalCount={players.length} error={null} onEnd={noop} />
      </Preview>
      <Preview label="Telão: ranking" width={1100}>
        <ResultsPanel ranking={ranking} onNewRound={noop} />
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
