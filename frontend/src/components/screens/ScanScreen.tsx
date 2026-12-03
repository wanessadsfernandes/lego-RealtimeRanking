import { useState } from "react";
import { Hand } from "lucide-react";

type Props = {
  onJoin: (name: string) => void;
  /** Falso enquanto a conexão com o servidor não abre. */
  canJoin?: boolean;
};

export function ScanScreen({ onJoin, canJoin = true }: Props) {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const trimmed = name.trim();

  function join() {
    if (!trimmed || submitted || !canJoin) return;
    setSubmitted(true);
    onJoin(trimmed);
  }

  return (
    <div className="screen screen-cream">
      <Hand className="screen-icon" size={34} color="var(--yellow-2)" strokeWidth={2.2} />
      <h2>Bem-vindo(a)!</h2>
      <p>Digite seu nome para entrar no ranking</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          join();
        }}
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
          aria-label="Seu nome"
          maxLength={20}
          autoFocus
        />
        <button type="submit" disabled={!trimmed || submitted || !canJoin}>
          Entrar na sala ▶
        </button>
      </form>
    </div>
  );
}
