import { CircleAlert } from "lucide-react";

type Props = { title: string; message: string };

export function MessageScreen({ title, message }: Props) {
  return (
    <div className="screen screen-cream">
      <CircleAlert className="screen-icon" size={34} color="var(--orange)" strokeWidth={2.2} />
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
  );
}
