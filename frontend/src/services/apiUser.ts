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

export async function getUserFavoritos(): Promise<{ favoritos: Edital[] } | null> {
  try {
    const res = await fetch(`${getApiBase()}/user/favoritos`, {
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

    return (await res.json()) as { favoritos: Edital[] };
  } catch (err) {
    console.error('Erro em getUserFavoritos:', err);
    return null;
  }
}

export async function getUserNotificacoes(): Promise<{ notificacoes: Edital[] } | null> {
  try {
    const res = await fetch(`${getApiBase()}/user/notificacoes`, {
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

    return (await res.json()) as { notificacoes: Edital[] };
  } catch (err) {
    console.error('Erro em getUserNotificacoes:', err);
    return null;
  }
}

export async function getUserSugeridos(): Promise<{ sugeridos: Edital[] } | null> {
  try {
    const res = await fetch(`${getApiBase()}/user/sugeridos`, {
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

    return (await res.json()) as { sugeridos: Edital[] };
  } catch (err) {
    console.error('Erro em getUserSugeridos:', err);
    return null;
  }
}

export async function getUserAlertas(): Promise<{ alertas: AlertaPrazo[] }> {
  try {
    const res = await fetch(`${getApiBase()}/user/alertas`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      return { alertas: [] };
    }

    return (await res.json()) as { alertas: AlertaPrazo[] };
  } catch (err) {
    console.error('Erro em getUserAlertas:', err);
    return { alertas: [] };
  }
}
