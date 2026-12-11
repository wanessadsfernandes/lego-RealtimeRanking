import { CircleAlert } from "lucide-react";

type Props = { title: string; message: string };

export function MessageScreen({ title, message }: Props) {
  return (
    <div className="card">
      <span className="card-icon">
        <CircleAlert size={32} color="var(--orange)" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <h1 className="title">{title}</h1>
      <p className="lead">{message}</p>
    </div>
  );
}
