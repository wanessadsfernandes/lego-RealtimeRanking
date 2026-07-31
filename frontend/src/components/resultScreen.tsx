import { CopyrightFooter } from "./footer";
import { formatTime } from "./timerScreen";
import "./resultScreen.css"

type Props = {
    position?: number;
    elapsedMs: number;
    onPlayAgain: () => void;
};

export function ResultScreen({ position, elapsedMs, onPlayAgain }: Props) {
    return (
        <div className="screen screen-cream">
            <div className="result-card">
                <p className="result-label">VOCÊ FICOU EM</p>
                <div className="result-bar" />
                <p className="result-time">{formatTime(elapsedMs)}</p>
                {position && <p className="result-position">{position}º lugar</p>}
            </div>
            <button className="btn-play-again" onClick={onPlayAgain}>Jogar novamente ↺</button>
            <CopyrightFooter variant="dark"/>
        </div>
    )
}