import { getApiBase } from './apiConfig';
import type { AlertaPrazo, Edital, User } from '../types/models';

function getAuthBaseUrl(): string {
  return import.meta.env.VITE_AUTH_BASE_URL || `${getApiBase()}/api/auth`;
}

export async function getUserData(): Promise<{ usuario: User } | null> {
  try {
    const res = await fetch(`${getAuthBaseUrl()}/me`, {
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

    return (await res.json()) as { usuario: User };
  } catch (err) {
    console.error('Erro em getUserData:', err);
    return null;
  }
}

export async function getUserFavoritos(): Promise<{ favoritos: Edital[] }> {
  const res = await fetch(`${getApiBase()}/api/user/favoritos`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new Error(errorData.erro || `Erro ao buscar favoritos: ${res.status}`);
  }

  return (await res.json()) as { favoritos: Edital[] };
}

export async function getUserNotificacoes(): Promise<{ notificacoes: Edital[] }> {
  const res = await fetch(`${getApiBase()}/api/user/notificacoes`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new Error(errorData.erro || `Erro ao buscar notificações: ${res.status}`);
  }

  return (await res.json()) as { notificacoes: Edital[] };
}

export async function getUserSugeridos(): Promise<{ sugeridos: Edital[] }> {
  const res = await fetch(`${getApiBase()}/api/user/sugeridos`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new Error(errorData.erro || `Erro ao buscar editais sugeridos: ${res.status}`);
  }

  return (await res.json()) as { sugeridos: Edital[] };
}

export async function getUserAlertas(): Promise<{ alertas: AlertaPrazo[] }> {
  const res = await fetch(`${getApiBase()}/api/user/alertas`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      return { alertas: [] };
    }
    throw new Error(`Erro ao buscar alertas: ${res.status}`);
  }

  return (await res.json()) as { alertas: AlertaPrazo[] };
}
