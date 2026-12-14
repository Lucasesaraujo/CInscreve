# CInscreve

O **CInscreve** é uma plataforma fullstack em **TypeScript** para **captação, validação colaborativa e acompanhamento de editais**.

---

## Arquitetura do Projeto

- **Frontend (React 19 + TypeScript + Vite + TanStack Query + Tailwind CSS v4)**
  - SPA modular com rotas protegidas (`PrivateRoute`), `ErrorBoundary`, skeletons e toasts centralizados
  - Busca server-side com debounce e paginação via TanStack Query
  - CRUD completo para autores/admins, toggle de favoritos e alertas de prazo próximo
  - Reverse proxy same-origin via Nginx no Docker (`/api/`, `/editais`, `/user`, `/health`)

- **Backend (Node.js 22 + Express 5 + TypeScript + MongoDB/Mongoose + Zod)**
  - API RESTful em camadas (`routes → controllers → services → models`)
  - Autenticação via cookies `HttpOnly` com **hashes SHA-256** e **Refresh Token Rotation** (detecção de reuso)
  - Validação declarativa com **Zod**, proteção CSRF por origem, `helmet`, `express-rate-limit` e **RBAC** (`user` / `admin` para moderação)
  - Documentação **OpenAPI / Swagger** em `/api/docs` e healthcheck em `/health`
  - Logs estruturados com `requestId` e graceful shutdown

---

## Variáveis de Ambiente

- Backend: copie `backend/.env.example` para `backend/.env`.
  - Para desenvolvimento local sem API externa, defina `ENABLE_DEV_AUTH=true` (habilita `ong1@gmail.com` / `123456` e `admin@cinscreve.org` / `admin123` fora de produção).
- Frontend: copie `frontend/.env.example` para `frontend/.env`.

---

## Execução Local

### Backend
```bash
cd backend
npm ci
npm run seed
npm run dev
```

### Frontend
```bash
cd frontend
npm ci
npm run dev
```

### Docker Compose
```bash
docker compose up --build -d
```

---

## Qualidade, Typecheck e Testes

### Backend
```bash
cd backend
npm run lint
npm run typecheck
npm run build
npm test -- --coverage
```

### Frontend
```bash
cd frontend
npm run lint
npm run typecheck
npx vitest run --coverage
npm run build
```
