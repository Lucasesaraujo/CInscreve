# CInscreve — Frontend

Interface web em **React 19 + TypeScript + Vite 6 + TanStack Query + Tailwind CSS v4**.

## Scripts

```bash
npm run dev        # Servidor Vite local (http://localhost:5002)
npm run lint       # ESLint em toda a codebase (.ts/.tsx)
npm run typecheck  # tsc --noEmit
npx vitest run     # Testes unitários e de componentes
npm run build      # Build de produção em dist/
```

## Configuração

Copie `.env.example` para `.env` (`VITE_API_URL=http://localhost:3002` em desenvolvimento local, ou `""` quando servido atrás do proxy reverso do Nginx em `docker-compose.yml`).

## Destaques da Arquitetura

- **Roteamento & Proteção:** `PrivateRoute` para `/sugerir` e `/meu-perfil`, além de `ErrorBoundary` global.
- **Estado & Dados:** `AuthContext`, `EditalContext`, `ToastContext` e TanStack Query para cache, busca *server-side* com *debounce* e invalidação automática após mutações.
- **Notificações & CRUD:** sino de alertas de prazo próximo (`NotificationBell`) no cabeçalho e edição/exclusão de editais na página de detalhes para autores e administradores.
