import type { EditalQueryParams } from './filtrosEditais';

export interface PaginacaoResult {
  parsedPage: number;
  parsedLimit: number;
  skip: number;
  ordenacao: Record<string, 1 | -1>;
}

const CAMPOS_PERMITIDOS = [
  'nome',
  'organizacao',
  'categoria',
  'validado',
  'periodoInscricao.inicio',
  'createdAt',
];

export function configurarPaginacaoOrdenacao(query: EditalQueryParams): PaginacaoResult {
  const { page = '1', limit = '6', sortBy, order } = query;

  const rawPage = Number.parseInt(String(page), 10);
  const rawLimit = Number.parseInt(String(limit), 10);

  const parsedPage = Number.isNaN(rawPage) ? 1 : Math.max(1, rawPage);
  const parsedLimit = Number.isNaN(rawLimit) ? 6 : Math.min(Math.max(1, rawLimit), 100);
  const skip = (parsedPage - 1) * parsedLimit;

  const ordenacao: Record<string, 1 | -1> = {};
  if (sortBy && CAMPOS_PERMITIDOS.includes(sortBy)) {
    ordenacao[sortBy] = order === 'desc' ? -1 : 1;
  }

  return { parsedPage, parsedLimit, skip, ordenacao };
}
