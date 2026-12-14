import { API_BASE_URL } from './apiConfig';

const AUTH_BASE_URL = import.meta.env.VITE_AUTH_BASE_URL || `${API_BASE_URL}/api/auth`;

export async function getUserData() {
  try {
    const res = await fetch(`${AUTH_BASE_URL}/me`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return null;
      }
      throw new Error(`Erro ao buscar dados do usuário: ${res.status} ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.error('Erro em getUserData:', err);
    return null;
  }
}

export async function getUserFavoritos() {
  try {
    const res = await fetch(`${API_BASE_URL}/user/favoritos`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return null;
      }
      throw new Error(`Erro ao buscar favoritos: ${res.status} ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.error('Erro em getUserFavoritos:', err);
    return null;
  }
}

export async function getUserNotificacoes() {
  try {
    const res = await fetch(`${API_BASE_URL}/user/notificacoes`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return null;
      }
      throw new Error(`Erro ao buscar notificações: ${res.status} ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.error('Erro em getUserNotificacoes:', err);
    return null;
  }
}

export async function getUserSugeridos() {
  try {
    const res = await fetch(`${API_BASE_URL}/user/sugeridos`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return null;
      }
      throw new Error(`Erro ao buscar editais sugeridos: ${res.status} ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.error('Erro em getUserSugeridos:', err);
    return null;
  }
}
