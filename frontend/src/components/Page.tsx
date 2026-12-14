import type { ReactNode } from "react";
import { Timer } from "lucide-react";

const APP_NAME = "Ranking em tempo real";

type Props = {
  /** Cor de fundo da página. */
  tone?: "cream" | "yellow" | "navy";
  /** Cabeçalho maior, para o telão. */
  large?: boolean;
  children: ReactNode;
};

/** Estrutura comum das telas: nome do app, conteúdo centralizado e rodapé. */
export function Page({ tone = "cream", large, children }: Props) {
  return (
    <div className={`page page-${tone}`}>
      <header className={large ? "page-header large" : "page-header"}>
        <Timer size={large ? 30 : 22} strokeWidth={2.4} aria-hidden="true" />
        {APP_NAME}
      </header>
      <main className="page-main">{children}</main>
      <footer className="site-footer">© 2026 Wanessa de Souza Fernandes. Todos os direitos reservados.</footer>
    </div>
  );
}
