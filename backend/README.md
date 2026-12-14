# CInscreve — Backend

API RESTful em **Node.js 22 + Express 5 + TypeScript + MongoDB (Mongoose)** para gestão, validação colaborativa e moderação de editais.

## Scripts

```bash
npm run dev        # Desenvolvimento com tsx watch (porta 3002)
npm run build      # Compila TypeScript para dist/
npm start          # Executa build de produção (node dist/index.js)
npm run seed       # Popula usuários demo e 24 editais iniciais
npm run lint       # ESLint (src e tests)
npm run typecheck  # tsc --noEmit
npm test           # Jest + Supertest + mongodb-memory-server
```

## Configuração

Copie `.env.example` para `.env` e ajuste as variáveis conforme seu ambiente. Em desenvolvimento sem API externa de autenticação, utilize `ENABLE_DEV_AUTH=true`.

## Endpoints Úteis

- **Swagger UI:** `GET /api/docs`
- **OpenAPI JSON:** `GET /api/docs.json`
- **Healthcheck:** `GET /health`
