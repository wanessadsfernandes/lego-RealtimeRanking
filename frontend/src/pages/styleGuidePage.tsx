import { ScanScreen } from "../components/screens/scanScreen";
import { WaitingScreen } from "../components/screens/waitingScreen";
import { TimerScreen } from "../components/screens/timerScreen";
import { WaitingResultsScreen } from "../components/screens/waitingResultsScreen";
import { RankingScreen } from "../components/screens/rankingScreen";

const mockRanking = [
  { position: 1, name: "Turma A - Equipe Foguete", elapsed_ms: 38200 },
  { position: 2, name: "Você", elapsed_ms: 44700 },
  { position: 3, name: "Turma C - Equipe Girassol", elapsed_ms: 51100 },
  { position: 4, name: "Turma B - Equipe Estrela", elapsed_ms: 62800 },
];

export function StyleGuidePage() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", padding: "24px", background: "#eee" }}>
      <div>
        <p style={{ fontFamily: "monospace", marginBottom: 8 }}>ScanScreen</p>
        <div className="app" style={{ minHeight: "auto", height: 560 }}>
          <ScanScreen onJoin={() => {}} />
        </div>
      </div>

      <div>
        <p style={{ fontFamily: "monospace", marginBottom: 8 }}>WaitingScreen</p>
        <div className="app" style={{ minHeight: "auto", height: 560 }}>
          <WaitingScreen totalCount={3} />
        </div>
      </div>

      <div>
        <p style={{ fontFamily: "monospace", marginBottom: 8 }}>TimerScreen</p>
        <div className="app" style={{ minHeight: "auto", height: 560 }}>
          <TimerScreen elapsedMs={12345} onFinish={() => {}} />
        </div>
      </div>

      <div>
        <p style={{ fontFamily: "monospace", marginBottom: 8 }}>WaitingResultsScreen</p>
        <div className="app" style={{ minHeight: "auto", height: 560 }}>
          <WaitingResultsScreen finishedCount={2} totalCount={4} />
        </div>
      </div>

      <div>
        <p style={{ fontFamily: "monospace", marginBottom: 8 }}>RankingScreen</p>
        <div className="app" style={{ minHeight: "auto", height: 560 }}>
          <RankingScreen ranking={mockRanking} playerName="Você" />
        </div>
      </div>
    </div>
  );
}