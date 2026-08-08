type Props = { totalCount: number };

export function WaitingScreen({ totalCount }: Props ) {
    return (
        <div className="screen screen-cream">
        <div style={{ fontSize: 30, marginBottom: 6 }}>⏳</div>
        <h2>Tudo pronto!</h2>
        <p>Aguardando o professor iniciar o desafio...</p>
        <p style={{ fontWeight: 800, color: "var(--navy)" }}>{totalCount} jogador(es) na sala</p>
    </div>
    );
}