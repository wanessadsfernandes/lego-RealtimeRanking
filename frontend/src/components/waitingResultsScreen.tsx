type Props = { finishedCount: number; totalCount: number };

export function WaitingResultsScreen({ finishedCount, totalCount }: Props) {
  return (
    <div className="screen screen-cream">
      <div style={{ fontSize: 30, marginBottom: 6 }}>🎉</div>
      <h2>Você terminou!</h2>
      <p>Aguardando os outros participantes...</p>
      <p style={{ fontWeight: 800, color: "var(--navy)" }}>{finishedCount} de {totalCount} finalizaram</p>
    </div>
  );
}