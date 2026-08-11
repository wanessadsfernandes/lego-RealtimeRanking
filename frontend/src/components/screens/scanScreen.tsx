import { useState } from "react";
import { Hand } from "lucide-react";
import { Footer } from "../footer";
import "../style/scanScreen.css";

type Props = { onJoin: (name: string) => void };

export function ScanScreen({ onJoin }: Props) {
  const [name, setName] = useState("");

  return (
    <div className="screen screen-cream">
      <Hand size={34} color="var(--yellow-2)" strokeWidth={2.2} style={{ marginBottom: 8 }} />
      <h2>Bem-vindo(a)!</h2>
      <p>Digite seu nome para entrar no ranking</p>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" maxLength={20} />
      <button disabled={name.trim().length === 0} onClick={() => onJoin(name.trim())}>
        Entrar na sala ▶
      </button>
      <Footer theme="dark" />
    </div>
  );
}