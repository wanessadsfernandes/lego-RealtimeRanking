import { Hourglass } from "lucide-react";

type Props = { totalCount: number };

export function WaitingScreen({ totalCount }: Props) {
  return (
    <div className="screen screen-cream">
      <Hourglass className="screen-icon" size={34} color="var(--yellow-2)" strokeWidth={2.2} />
      <h2>Tudo pronto!</h2>
      <p>Aguardando o professor iniciar o desafio...</p>
      <span className="status-badge">{totalCount} jogador(es) na sala</span>
    </div>
  );
}
