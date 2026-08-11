import "../style/timerScreen.css";
import { Timer } from "lucide-react";
import { Footer } from "../footer";

type Props = { elapsedMs: number; onFinish: () => void };

function formatTime(ms: number): string {
  const total = ms / 1000;
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = Math.floor(total % 60).toString().padStart(2, "0");
  const d = Math.floor((total * 10) % 10);
  return `${m}:${s}.${d}`;
}

export function TimerScreen({ elapsedMs, onFinish }: Props) {
  return (
    <div className="screen screen-navy">
      <Timer size={32} color="var(--yellow)" strokeWidth={2.2} style={{ marginBottom: 8 }} />
      <p>Complete o desafio o mais rápido possível!</p>
      <div className="timer-display">{formatTime(elapsedMs)}</div>
      <button onClick={onFinish}>FINALIZAR ✔</button>
      <Footer theme="light" />
    </div>
  );
}