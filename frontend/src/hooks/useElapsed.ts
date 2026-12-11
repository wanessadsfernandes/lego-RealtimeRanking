import { useEffect, useState } from "react";

/**
 * Milissegundos desde `startsAt` (valor de performance.now), atualizados a cada 100 ms
 * enquanto `running` for verdadeiro. Negativo durante a contagem regressiva.
 */
export function useElapsed(startsAt: number | null, running: boolean): number {
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    if (startsAt === null || !running) return;
    const tick = () => setNow(performance.now());
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [startsAt, running]);

  return startsAt === null ? 0 : now - startsAt;
}
