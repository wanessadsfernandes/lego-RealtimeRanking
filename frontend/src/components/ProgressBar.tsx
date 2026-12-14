type Props = { value: number; total: number };

/** Barra de quantos jogadores já terminaram. O texto equivalente fica ao lado, visível. */
export function ProgressBar({ value, total }: Props) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="progress" aria-hidden="true">
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}
