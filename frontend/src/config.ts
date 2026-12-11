/** Endereço do backend. Em produção, defina VITE_API_URL no ambiente de build. */
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";
export const WS_URL = API_URL.replace(/^http/, "ws");
