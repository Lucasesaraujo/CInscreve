import { API_BASE_URL } from './apiConfig';

const BASE_URL = `${API_BASE_URL}/editais`;

export async function buscarEditais(filtros = {}, { page = 1, limit = 24 } = {}) {
  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });

    const res = await fetch(`${BASE_URL}?${params.toString()}`, {
      credentials: 'include',
    });

    if (!res.ok) {
      throw new Error(`Erro ao buscar editais: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    return {
      editais: data.editais || [],
      total: data.total || 0,
      paginaAtual: data.page || page,
      totalPaginas: data.totalPages || 1,
    };
  } catch (err) {
    console.error('Erro ao buscar editais:', err);
    return { editais: [], total: 0, paginaAtual: 1, totalPaginas: 1 };
  }
}

export async function getEditaisNaoValidados(limit = 24) {
  return buscarEditais({ validado: false }, { limit });
}

export async function getEditaisValidados(limit = 24) {
  return buscarEditais({ validado: true }, { limit });
}

export async function getEditaisDestaque(limit = 6) {
  try {
    const res = await fetch(`${BASE_URL}/destaque?limit=${limit}`, {
      credentials: 'include',
    });

    if (!res.ok) {
      throw new Error(`Erro ao buscar editais em destaque: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    return {
      editais: data.editais || [],
      total: data.editais?.length || 0,
      paginaAtual: 1,
      totalPaginas: 1,
    };
  } catch (err) {
    console.error('Erro ao buscar editais em destaque:', err);
    return { editais: [], total: 0, paginaAtual: 1, totalPaginas: 1 };
  }
}

export async function getEditalById(editalId) {
  const res = await fetch(`${BASE_URL}/${editalId}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Edital não encontrado.');
    }
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.erro || `Erro ao buscar edital: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function criarEdital(payload) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(errorData.erro || `Erro ao sugerir edital: ${res.status}`);
    error.status = res.status;
    throw error;
  }

  return res.json();
}

export async function validarEdital(editalId) {
  const res = await fetch(`${BASE_URL}/${editalId}/validar`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(errorData.erro || `Erro ao validar edital: ${res.status}`);
    error.status = res.status;
    throw error;
  }

  return res.json();
}

export async function denunciarEdital(editalId) {
  const res = await fetch(`${BASE_URL}/${editalId}/denunciar`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(errorData.erro || 'Erro ao denunciar edital');
    error.status = res.status;
    throw error;
  }

  return res.json();
}

export async function toggleFavoritoEdital(editalId) {
  const res = await fetch(`${API_BASE_URL}/user/favoritar/${editalId}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(errorData.erro || `Erro ao alternar favorito: ${res.status}`);
    error.status = res.status;
    throw error;
  }

  return res.json();
}

export async function toggleNotificacoesEdital(editalId) {
  const res = await fetch(`${API_BASE_URL}/user/notificar/${editalId}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(errorData.erro || `Erro ao alternar notificação: ${res.status}`);
    error.status = res.status;
    throw error;
  }

  return res.json();
}
