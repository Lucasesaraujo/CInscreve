import type { EditalStatus } from '../types/domain';

export interface EditalQueryParams {
  nome?: string;
  organizacao?: string;
  validado?: string;
  dataInicio?: string;
  dataFim?: string;
  area?: string;
  status?: EditalStatus;
  page?: string;
  limit?: string;
  sortBy?: string;
  order?: string;
}

function escapeRegex(value: string): string {
  return String(value)
    .trim()
    .slice(0, 200)
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function construirFiltroEditais(query: EditalQueryParams): Record<string, unknown> {
  const { nome, organizacao, validado, dataInicio, dataFim, area, status } = query;
  const filtro: Record<string, unknown> = {
    status: status || 'ativo',
  };

  if (nome) filtro.nome = new RegExp(escapeRegex(nome), 'i');
  if (organizacao) filtro.organizacao = new RegExp(escapeRegex(organizacao), 'i');
  if (validado !== undefined) filtro.validado = validado === 'true';
  if (area) filtro.categoria = area;

  if (dataInicio || dataFim) {
    const filtroData: Record<string, Date> = {};
    if (dataInicio) {
      const inicioDate = new Date(dataInicio);
      if (!Number.isNaN(inicioDate.getTime())) filtroData.$gte = inicioDate;
    }
    if (dataFim) {
      const fimDate = new Date(dataFim);
      if (!Number.isNaN(fimDate.getTime())) filtroData.$lte = fimDate;
    }
    if (Object.keys(filtroData).length > 0) {
      filtro['periodoInscricao.inicio'] = filtroData;
    }
  }

  return filtro;
}
