# CInscreve

O **CInscreve** é uma plataforma para **captação e validação colaborativa de editais**, permitindo que organizações encontrem, filtrem, sugiram, validem e favoritem oportunidades relevantes.

---

## Arquitetura do Projeto

- **Frontend (React + Vite + Tailwind CSS v4)**
  - SPA modular com rotas protegidas (`PrivateRoute`) e contextos (`AuthContext`, `EditalContext`)
  - Consumo da API REST com `fetch` e cookies de sessão (`credentials: 'include'`)
  - Carrosséis, busca por nome/categoria, sugestão e validação comunitária de editais

- **Backend (Node.js + Express 5 + MongoDB / Mongoose)**
  - API RESTful em camadas (`routes → controllers → services → models`)
  - Autenticação com **JWT** (`accessToken` + `refreshToken`) em cookies `HttpOnly`
  - Hardening com `helmet`, CORS configurável, validação de URLs e `express-rate-limit`
  - Testes automatizados com **Jest + Supertest** (com suporte a `mongodb-memory-server`)

---

## Tecnologias Utilizadas

- **Frontend:** React 19, Vite 6, React Router DOM 7, Tailwind CSS 4, Lucide React, Vitest + Testing Library
- **Backend:** Node.js 22, Express 5, Mongoose 8, JSON Web Token, Helmet, Axios, Winston, Jest + Supertest

---

## Variáveis de Ambiente

Copie os arquivos de exemplo antes de rodar localmente:

- Backend: `backend/.env.example` → `backend/.env`
- Frontend: `frontend/.env.example` → `frontend/.env`

---

## Execução Local

### Backend
```bash
cd backend
npm ci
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

## Testes e Qualidade

### Backend
```bash
cd backend
npm test
```

### Frontend
```bash
cd frontend
npm run lint
npx vitest run
npm run build
```
