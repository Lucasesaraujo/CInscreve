import { env } from './env';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CInscreve API',
    version: '2.1.0',
    description:
      'API RESTful do CInscreve para captação, validação colaborativa, moderação e acompanhamento de editais.',
  },
  servers: [
    {
      url: env.isProduction ? '/' : `http://localhost:${env.port}`,
      description: env.isProduction ? 'Servidor de Produção' : 'Servidor Local',
    },
  ],
  tags: [
    { name: 'Health', description: 'Status do serviço' },
    { name: 'Auth', description: 'Autenticação e sessão via cookies HttpOnly' },
    { name: 'Editais', description: 'Listagem, criação, edição, validação, denúncia e moderação' },
    { name: 'User', description: 'Favoritos, notificações, alertas de prazo e sugeridos' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Verifica saúde da API e conexão com MongoDB',
        responses: {
          200: { description: 'Aplicação saudável' },
          503: { description: 'Banco desconectado' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Autentica usuário e define cookies HttpOnly',
        responses: {
          200: { description: 'Login realizado com sucesso' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Credenciais inválidas' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Retorna dados do usuário autenticado',
        responses: { 200: { description: 'Dados do usuário' }, 401: { description: 'Não autenticado' } },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Renova accessToken e rotaciona refreshToken',
        responses: { 200: { description: 'Tokens rotacionados com sucesso' }, 403: { description: 'Token inválido ou reuso detectado' } },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoga a sessão atual e limpa os cookies',
        responses: { 200: { description: 'Logout realizado' } },
      },
    },
    '/api/editais': {
      get: {
        tags: ['Editais'],
        summary: 'Lista editais ativos com paginação e filtros',
        responses: { 200: { description: 'Lista paginada de editais' } },
      },
      post: {
        tags: ['Editais'],
        summary: 'Sugere um novo edital',
        responses: { 201: { description: 'Edital criado' }, 400: { description: 'Erro de validação' }, 401: { description: 'Não autenticado' } },
      },
    },
    '/api/editais/destaque': {
      get: {
        tags: ['Editais'],
        summary: 'Lista editais ativos em destaque por favoritos',
        responses: { 200: { description: 'Editais em destaque' } },
      },
    },
    '/api/editais/moderacao': {
      get: {
        tags: ['Editais'],
        summary: 'Lista editais em quarentena aguardando moderação (Admin)',
        responses: { 200: { description: 'Lista de moderação' }, 403: { description: 'Acesso restrito a administradores' } },
      },
    },
    '/api/editais/{id}': {
      get: {
        tags: ['Editais'],
        summary: 'Busca detalhes de um edital ativo por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Detalhes do edital' }, 404: { description: 'Edital não encontrado' } },
      },
      put: {
        tags: ['Editais'],
        summary: 'Atualiza um edital (autor ou admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Edital atualizado' }, 403: { description: 'Sem permissão' } },
      },
      delete: {
        tags: ['Editais'],
        summary: 'Remove um edital (autor ou admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Edital removido' }, 403: { description: 'Sem permissão' } },
      },
    },
    '/api/editais/{id}/validar': {
      post: {
        tags: ['Editais'],
        summary: 'Valida um edital comunitariamente',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Edital validado' } },
      },
    },
    '/api/editais/{id}/denunciar': {
      post: {
        tags: ['Editais'],
        summary: 'Denuncia um edital suspeito (quarentena ao atingir limite)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Denúncia registrada' } },
      },
    },
    '/api/editais/{id}/moderar': {
      patch: {
        tags: ['Editais'],
        summary: 'Aprova ou arquiva edital em revisão (Admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Edital moderado' }, 403: { description: 'Acesso restrito a administradores' } },
      },
    },
    '/api/user/favoritos': {
      get: {
        tags: ['User'],
        summary: 'Lista editais favoritados pelo usuário',
        responses: { 200: { description: 'Favoritos' } },
      },
    },
    '/api/user/favoritar/{id}': {
      patch: {
        tags: ['User'],
        summary: 'Alterna favorito de um edital',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Favorito alternado' } },
      },
    },
    '/api/user/notificacoes': {
      get: {
        tags: ['User'],
        summary: 'Lista editais marcados para notificação',
        responses: { 200: { description: 'Notificações' } },
      },
    },
    '/api/user/notificar/{id}': {
      patch: {
        tags: ['User'],
        summary: 'Alterna notificação de um edital',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Notificação alternada' } },
      },
    },
    '/api/user/alertas': {
      get: {
        tags: ['User'],
        summary: 'Lista alertas de prazos próximos (próximos 7 dias)',
        responses: { 200: { description: 'Alertas de prazo' } },
      },
    },
    '/api/user/sugeridos': {
      get: {
        tags: ['User'],
        summary: 'Lista editais sugeridos pelo usuário',
        responses: { 200: { description: 'Sugeridos' } },
      },
    },
  },
};
