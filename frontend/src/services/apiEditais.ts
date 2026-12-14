import { getApiBase } from './apiConfig';
import type { Edital, EditalDetail, EditalPayload, PaginatedEditais } from '../types/models';

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function getEditaisBase(): string {
  return `${getApiBase()}/api/editais`;
}

export async function buscarEditais(
  filtros: Record<string, string | boolean | undefined> = {},
  { page = 1, limit = 24 }: { page?: number; limit?: number } = {}
): Promise<PaginatedEditais> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  const res = await fetch(`${getEditaisBase()}?${params.toString()}`, {
    credentials: 'include',
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao buscar editais: ${res.status}`, res.status);
  }

  const data = (await res.json()) as {
    editais?: Edital[];
    total?: number;
    page?: number;
    totalPages?: number;
  };

  return {
    editais: data.editais || [],
    total: data.total || 0,
    paginaAtual: data.page || page,
    totalPaginas: data.totalPages || 1,
  };
}

export async function getEditaisNaoValidados(limit = 24): Promise<PaginatedEditais> {
  return buscarEditais({ validado: false }, { limit });
}

export async function getEditaisValidados(limit = 24): Promise<PaginatedEditais> {
  return buscarEditais({ validado: true }, { limit });
}

export async function getEditaisDestaque(limit = 6): Promise<PaginatedEditais> {
  const res = await fetch(`${getEditaisBase()}/destaque?limit=${limit}`, {
    credentials: 'include',
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao buscar editais em destaque: ${res.status}`, res.status);
  }

  const data = (await res.json()) as { editais?: Edital[] };
  return {
    editais: data.editais || [],
    total: data.editais?.length || 0,
    paginaAtual: 1,
    totalPaginas: 1,
  };
}

export async function getEditalById(editalId: string): Promise<EditalDetail> {
  const res = await fetch(`${getEditaisBase()}/${editalId}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new ApiError('Edital não encontrado.', 404);
    }
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao buscar edital: ${res.status}`, res.status);
  }

  return (await res.json()) as EditalDetail;
}

export async function criarEdital(payload: EditalPayload): Promise<Edital> {
  const res = await fetch(getEditaisBase(), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao sugerir edital: ${res.status}`, res.status);
  }

  return (await res.json()) as Edital;
}

export async function atualizarEdital(
  editalId: string,
  payload: Partial<EditalPayload>
): Promise<Edital> {
  const res = await fetch(`${getEditaisBase()}/${editalId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao atualizar edital: ${res.status}`, res.status);
  }

  return (await res.json()) as Edital;
}

export async function removerEdital(editalId: string): Promise<{ mensagem: string }> {
  const res = await fetch(`${getEditaisBase()}/${editalId}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao remover edital: ${res.status}`, res.status);
  }

  return (await res.json()) as { mensagem: string };
}

export async function validarEdital(editalId: string): Promise<{ mensagem: string; edital: Edital }> {
  const res = await fetch(`${getEditaisBase()}/${editalId}/validar`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao validar edital: ${res.status}`, res.status);
  }

  return (await res.json()) as { mensagem: string; edital: Edital };
}

export async function denunciarEdital(editalId: string): Promise<{
  mensagem: string;
  emRevisao?: boolean;
  editalDeletado?: boolean;
  totalDenuncias?: number;
}> {
  const res = await fetch(`${getEditaisBase()}/${editalId}/denunciar`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || 'Erro ao denunciar edital', res.status);
  }

  return res.json() as Promise<{
    mensagem: string;
    emRevisao?: boolean;
    editalDeletado?: boolean;
    totalDenuncias?: number;
  }>;
}

export async function getEditaisModeracao(): Promise<{ editais: Edital[] }> {
  const res = await fetch(`${getEditaisBase()}/moderacao`, {
    method: 'GET',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao buscar fila de moderação: ${res.status}`, res.status);
  }

  return (await res.json()) as { editais: Edital[] };
}

export async function moderarEdital(
  editalId: string,
  acao: 'aprovar' | 'arquivar'
): Promise<{ mensagem: string; edital: Edital }> {
  const res = await fetch(`${getEditaisBase()}/${editalId}/moderar`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ acao }),
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao moderar edital: ${res.status}`, res.status);
  }

  return (await res.json()) as { mensagem: string; edital: Edital };
}

export async function toggleFavoritoEdital(
  editalId: string
): Promise<{ mensagem: string; favoritos: Array<string | Edital> }> {
  const res = await fetch(`${getApiBase()}/api/user/favoritar/${editalId}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao alternar favorito: ${res.status}`, res.status);
  }

  return (await res.json()) as { mensagem: string; favoritos: Array<string | Edital> };
}

export async function toggleNotificacoesEdital(
  editalId: string
): Promise<{ mensagem: string; notificacoes: Array<string | Edital> }> {
  const res = await fetch(`${getApiBase()}/api/user/notificar/${editalId}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new ApiError(errorData.erro || `Erro ao alternar notificação: ${res.status}`, res.status);
  }

  return (await res.json()) as { mensagem: string; notificacoes: Array<string | Edital> };
}
