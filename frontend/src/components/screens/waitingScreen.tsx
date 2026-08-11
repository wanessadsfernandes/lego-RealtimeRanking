import { Hourglass } from "lucide-react";
import { Footer } from "../footer"

type Props = { totalCount: number };

export function WaitingScreen({ totalCount }: Props) {
  return (
    <div className="screen screen-cream">
      <Hourglass size={34} color="var(--yellow-2)" strokeWidth={2.2} style={{ marginBottom: 8 }} />
      <h2>Tudo pronto!</h2>
      <p>Aguardando o professor iniciar o desafio...</p>
      <span className="status-badge on-yellow">{totalCount} jogador(es) na sala</span>
      <Footer theme="dark"/>
    </div>
  );
}