# Desafio LEGO — Ranking em tempo real

Cronômetro compartilhado para desafios em sala de aula. O professor abre o **telão**, os alunos
entram pelo **QR Code** no celular, todos começam juntos após uma contagem regressiva de 3 s e o
ranking aparece assim que o último termina.

```
frontend/   React + TypeScript + Vite (telão e tela do jogador)
backend/    Go: API HTTP, WebSocket e PostgreSQL
```

## Rodando localmente

Pré-requisitos: Go 1.25+ e Node 20+.

```bash
# backend → http://localhost:8000
cd backend
cp .env.example .env   # ajuste se necessário; DATABASE_URL é opcional
go run .

# frontend → http://localhost:5173
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173` (telão) e escaneie o QR Code. Para testar pelo celular na mesma rede,
rode o Vite com `--host`, use o IP da máquina em `FRONTEND_URL`/`CORS_ORIGINS` e em `VITE_API_URL`.

Testes do backend: `cd backend && go test ./...`

## Configuração

**Backend** (`backend/.env` ou variáveis de ambiente)

| Variável       | Padrão                                                          | Uso                                         |
| -------------- | --------------------------------------------------------------- | ------------------------------------------- |
| `PORT`         | `8000`                                                          | Porta HTTP                                  |
| `FRONTEND_URL` | `http://localhost:5173`                                         | Base do link do QR Code                     |
| `CORS_ORIGINS` | `http://localhost:5173,https://lego-realtime-ranking.vercel.app` | Origens aceitas na API e no WebSocket       |
| `DATABASE_URL` | —                                                               | PostgreSQL. Sem ela, os tempos não são salvos |

**Frontend** (`frontend/.env.local`)

| Variável       | Padrão                  | Uso                |
| -------------- | ----------------------- | ------------------ |
| `VITE_API_URL` | `http://localhost:8000` | Endereço do backend |

## API

| Método | Rota                          | Descrição                                       |
| ------ | ----------------------------- | ----------------------------------------------- |
| GET    | `/`                           | Health check                                    |
| POST   | `/api/sessions`               | Cria uma sessão → `{ session_id, join_url }`    |
| GET    | `/api/sessions/{id}/qrcode`   | PNG do QR Code da sessão                         |
| GET    | `/api/ranking?limit=10`       | Melhores tempos de todas as rodadas (máx. 100)  |
| GET    | `/ws/{id}`                    | WebSocket da sessão                              |

### Mensagens do WebSocket

Cliente → servidor: `join {name}`, `finish`, `start_round`, `end_round`.

Servidor → cliente: `joined {player_id}`, `lobby {total_count}`, `round_started {countdown_ms}`,
`progress {finished_count, total_count}`, `round_finished {ranking}`, `error {message}`.

O cronômetro é exibido localmente por cada cliente; o tempo oficial de cada jogador é medido
pelo servidor.

## Deploy

- **Frontend:** Vercel, com `VITE_API_URL` apontando para o backend (`vercel.json` já trata as rotas da SPA).
- **Backend:** qualquer serviço que rode containers, usando `backend/Dockerfile`. Defina
  `FRONTEND_URL`, `CORS_ORIGINS` e `DATABASE_URL`; a tabela `rankings` é criada automaticamente
  se ainda não existir.
