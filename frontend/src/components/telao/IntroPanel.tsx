import type { CSSProperties } from "react";

const STEPS = ["Aponte a câmera para o QR Code", "Digite seu nome", "Espere o professor dar a largada"];

type Props = { durationMs: number };

/** Instruções mostradas por alguns segundos antes do QR Code. */
export function IntroPanel({ durationMs }: Props) {
  return (
    <div className="panel intro">
      <h1 className="intro-title">Entre na sala pelo celular</h1>
      <p className="intro-lead">Em instantes o QR Code aparece aqui.</p>
      <ol className="intro-steps">
        {STEPS.map((step, i) => (
          <li key={step}>
            <span className="step-number">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <div className="intro-timer" style={{ "--intro-duration": `${durationMs}ms` } as CSSProperties}>
        <span />
      </div>
    </div>
  );
}
