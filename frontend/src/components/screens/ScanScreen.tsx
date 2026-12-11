import { useState } from "react";
import { LogIn } from "lucide-react";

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
    <div className="card">
      <span className="card-icon">
        <LogIn size={32} color="var(--yellow-2)" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <h1 className="title">Bem-vindo(a)!</h1>
      <p className="lead">Digite seu nome para entrar na sala.</p>
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault();
          join();
        }}
      >
        <label className="field-label" htmlFor="player-name">
          Seu nome
        </label>
        <input
          id="player-name"
          className="field"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Ana"
          maxLength={20}
          autoComplete="off"
          autoFocus
        />
        <button className="btn btn-green btn-block" type="submit" disabled={!trimmed || submitted || !canJoin}>
          {canJoin ? "Entrar na sala" : "Conectando..."}
        </button>
      </form>
    </div>
  );
}
