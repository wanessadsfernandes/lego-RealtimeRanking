import { PartyPopper } from "lucide-react";

type Props = { finishedCount: number; totalCount: number };

export function WaitingResultsScreen({ finishedCount, totalCount }: Props) {
  return (
    <div className="screen screen-cream">
      <PartyPopper className="screen-icon" size={34} color="var(--orange)" strokeWidth={2.2} />
      <h2>Você terminou!</h2>
      <p>Aguardando os outros participantes...</p>
      <span className="status-badge">
        {finishedCount} de {totalCount} finalizaram
      </span>
    </div>
  );
}
