# CInscreve

Plataforma fullstack em **TypeScript** para **captação, validação colaborativa, moderação e acompanhamento de editais** voltada a ONGs e organizações de impacto social.

---

## Funcionalidades Principais

- **Descoberta e Busca de Editais:** listagem por categorias, carrosséis (em destaque, validados e aguardando validação), busca *server-side* com *debounce* e paginação acumulativa via TanStack Query.
- **Sugestão e CRUD Completo:** usuários autenticados podem sugerir novos editais; autores e administradores podem editar ou excluir seus editais diretamente pela interface.
- **Validação Colaborativa & Moderação (RBAC):** editais sugeridos passam por validação comunitária (3 validações independentes tornam o edital validado) e denúncias enviam editais suspeitos para quarentena (`status: 'em_revisao'`) para revisão de moderadores (`admin`).
- **Favoritos & Alertas de Prazo:** gerenciamento de editais favoritos e notificações com painel de alertas (`NotificationBell`) para editais acompanhados encerrando nos próximos 7 dias.
- **Documentação & Observabilidade:** especificação **OpenAPI / Swagger** em `/api/docs`, *healthcheck* em `/health`, `X-Request-Id` e logs estruturados via Winston.

---

## Stack Tecnológica

- **Frontend (`frontend/`):** React 19, TypeScript, Vite 6, React Router DOM 7, TanStack Query, Tailwind CSS v4, Lucide React, Vitest + Testing Library (`@vitest/coverage-v8`).
- **Backend (`backend/`):** Node.js 22, Express 5, TypeScript (`strict: true`), MongoDB + Mongoose 8, Zod, JSON Web Token, Helmet, Express Rate Limit, Swagger UI Express, Winston, Jest + Supertest + `mongodb-memory-server`.
- **Infraestrutura & CI/CD:** Docker multi-stage, Nginx com proxy reverso *same-origin*, GitHub Actions (`.github/workflows/ci.yml`), Dependabot e `.gitattributes` (LF).

---

## Estrutura do Projeto

```text
CInscreve/
├── .github/
│   ├── workflows/ci.yml        # Pipeline CI (lint, typecheck, build e testes com cobertura)
│   └── dependabot.yml          # Atualizações automáticas de dependências
├── backend/
│   ├── assets/default_covers/  # Capas padrão otimizadas em WebP por categoria
│   ├── src/
│   │   ├── config/             # env, database, logger (Winston) e swagger (OpenAPI 3.0.3)
│   │   ├── controllers/        # authController, editalController, userController
│   │   ├── middlewares/        # auth, RBAC, Zod validate, CSRF, rate limit, requestId, ObjectId
│   │   ├── models/             # User, Edital (índices + busca textual PT-BR), Token
│   │   ├── routes/             # authRoutes, editalRoutes, userRoutes
│   │   ├── schemas/            # Schemas Zod de entrada
│   │   ├── seeds/              # seedEditais.ts (usuários demo + 24 editais)
│   │   ├── services/           # Regras de negócio e rotação de tokens
│   │   ├── types/              # Tipagens de domínio e Express Request augmentation
│   │   └── utils/              # Hashes SHA-256, JWT, filtros anti-ReDoS, paginação, URLs
│   ├── tests/                  # Suíte Jest + Supertest + mongodb-memory-server
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/         # UI, Header, NotificationBell, PrivateRoute, ErrorBoundary, SkeletonCard
│   │   ├── contexts/           # AuthContext, EditalContext, ToastContext
│   │   ├── pages/              # Home, Login, Editais, EditalEspecifico, PaginaUsuario, SugerirEditais
│   │   ├── services/           # apiConfig, apiAuth, apiEditais, apiUser
│   │   ├── tests/              # Suíte Vitest + Testing Library
│   │   └── types/              # Modelos TypeScript compartilhados na UI
│   ├── nginx.conf              # Proxy reverso same-origin para o backend
│   └── Dockerfile
├── docs/ADRs/                  # Architecture Decision Records (ADR-001 a ADR-005)
└── docker-compose.yml
```

---

## Segurança e Autenticação

- **Cookies `HttpOnly` + Hashes SHA-256:** `accessToken` (1h) e `refreshToken` (30d) são enviados em cookies `HttpOnly` e armazenados no MongoDB exclusivamente como hashes SHA-256 (`accessTokenHash`, `refreshTokenHash`).
- **Refresh Token Rotation & Detecção de Reuso:** cada renovação emite um novo par com `jti` único e invalida o refresh token anterior; tentativas de reuso revogam toda a `tokenFamily` da sessão.
- **Hardening da API:** `helmet`, CORS configurável via `CORS_ORIGINS`, proteção **CSRF** por validação de `Origin` em rotas mutáveis com cookie, validação **Zod**, anti-**IDOR** (`sugeridoPor` ou `admin`), anti-**Mass-Assignment**, escape de regex anti-**ReDoS**, validação de protocolo `http`/`https` em links/anexos e `express-rate-limit` dedicado em `/api/auth/*`.

---

## Principais Endpoints

| Grupo | Endpoint | Descrição |
| --- | --- | --- |
| **Health / Docs** | `GET /health` | Status da API e da conexão com MongoDB |
| **Health / Docs** | `GET /api/docs` (`GET /api/docs.json`) | Documentação OpenAPI / Swagger |
| **Auth** | `POST /api/auth/login` | Autentica usuário e define cookies de sessão |
| **Auth** | `GET /api/auth/me` | Retorna dados completos do usuário logado |
| **Auth** | `POST /api/auth/refresh` | Rotaciona `accessToken` e `refreshToken` |
| **Auth** | `POST /api/auth/logout` | Revoga sessão atual e limpa cookies |
| **Editais** | `GET /editais`, `GET /editais/destaque`, `GET /editais/nao-validados` | Listagem paginada, destaques e aguardando validação |
| **Editais** | `GET /editais/:id` | Detalhes do edital (sem expor e-mails de terceiros) |
| **Editais** | `POST /editais`, `PUT /editais/:id`, `DELETE /editais/:id` | Criação e gestão por autor ou `admin` |
| **Editais** | `POST /editais/:id/validar`, `POST /editais/:id/denunciar` | Validação comunitária e denúncia |
| **Moderação** | `GET /editais/moderacao`, `PATCH /editais/:id/moderar` | Fila e decisão administrativa (`aprovar`/`arquivar`) |
| **Usuário** | `GET /user/favoritos`, `PATCH /user/favoritar/:id` | Listagem e toggle de favoritos |
| **Usuário** | `GET /user/notificacoes`, `PATCH /user/notificar/:id`, `GET /user/alertas` | Notificações e alertas de prazos próximos (7 dias) |
| **Usuário** | `GET /user/sugeridos` | Editais sugeridos pelo usuário autenticado |

---

## Variáveis de Ambiente

Copie os arquivos de exemplo antes de executar:

- **Backend:** `backend/.env.example` → `backend/.env`
- **Frontend:** `frontend/.env.example` → `frontend/.env`

| Serviço | Variável | Descrição | Padrão / Exemplo |
| --- | --- | --- | --- |
| Backend | `PORT` | Porta HTTP da API | `3002` |
| Backend | `NODE_ENV` | Ambiente (`development`, `production`, `test`) | `development` |
| Backend | `MONGO_URI` | String de conexão do MongoDB | `mongodb://localhost:27017/cinscreve` |
| Backend | `MONGO_URI_TEST` | MongoDB opcional para testes (usa `mongodb-memory-server` se omitido) | — |
| Backend | `JWT_SECRET` / `JWT_REFRESH_SECRET` | Chaves de assinatura dos tokens JWT | — |
| Backend | `EXTERNAL_AUTH_API_URL` | URL do provedor externo de autenticação | — |
| Backend | `CORS_ORIGINS` | Origens permitidas separadas por vírgula | `http://localhost:5002` |
| Backend | `REPORT_THRESHOLD` | Denúncias necessárias para quarentena (`em_revisao`) | `5` |
| Backend | `ENABLE_DEV_AUTH` | Habilita contas demo locais fora de produção (`false` em prod) | `false` |
| Frontend | `VITE_API_URL` | Base URL da API (vazio para *same-origin* no Nginx) | `http://localhost:3002` |

### Contas Demo (apenas com `ENABLE_DEV_AUTH=true` fora de produção)
- **Usuário (`user`):** `ong1@gmail.com` / `123456`
- **Moderador (`admin`):** `admin@cinscreve.org` / `admin123`

---

## Execução Local

### 1. Subir MongoDB local (Docker)
```bash
docker run -d --name cinscreve_mongo -p 27017:27017 mongo:7
```

### 2. Backend
```bash
cd backend
npm ci
npm run seed   # Cria usuários demo e 24 editais iniciais
npm run dev    # http://localhost:3002 (Swagger em /api/docs)
```

### 3. Frontend
```bash
cd frontend
npm ci
npm run dev    # http://localhost:5002
```

### Execução com Docker Compose
Certifique-se de que `backend/.env` existe e execute:
```bash
docker compose up --build -d
```
O Nginx serve o frontend em `http://localhost:5002` e faz proxy reverso *same-origin* de `/api/`, `/editais`, `/user`, `/health` e `/assets/default_covers/` para o serviço `backend:3002`.

---

## Qualidade, Typecheck e Testes

### Backend (`cd backend`)
```bash
npm run lint
npm run typecheck
npm run build
npx jest --runInBand --coverage
```

### Frontend (`cd frontend`)
```bash
npm run lint
npm run typecheck
npx vitest run --coverage
npm run build
```

---

## Documentação Adicional

- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
- [Architecture Decision Records (ADRs)](docs/ADRs/)
