import { PartyPopper } from "lucide-react";
import { Footer } from "../footer"

type Props = { finishedCount: number; totalCount: number };

export function WaitingResultsScreen({ finishedCount, totalCount }: Props) {
  return (
    <div className="screen screen-cream">
      <PartyPopper size={34} color="var(--orange)" strokeWidth={2.2} style={{ marginBottom: 8 }} />
      <h2>Você terminou!</h2>
      <p>Aguardando os outros participantes...</p>
      <span className="status-badge on-yellow">{finishedCount} de {totalCount} finalizaram</span>
    <Footer theme="dark"/>
    </div>
  );
}