import "./footer.css";

type FooterProps = {
  theme?: 'light' | 'dark';
};

export function Footer({ theme = 'light' }: FooterProps) {
  return (
    <footer className={`site-footer ${theme}`}>
      © 2026 Wanessa de Souza Fernandes. Todos os direitos reservados.
    </footer>
  );
}