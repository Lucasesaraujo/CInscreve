import { getApiBase } from './apiConfig';
import { getUserData } from './apiUser';
import type { User } from '../types/models';

export { getUserData };

function getAuthBaseUrl(): string {
  return import.meta.env.VITE_AUTH_BASE_URL || `${getApiBase()}/api/auth`;
}

export async function loginUser(email: string, password: string): Promise<{ usuario: User }> {
  const res = await fetch(`${getAuthBaseUrl()}/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as { erro?: string };
    throw new Error(errorData.erro || 'Erro ao fazer login');
  }

  return (await res.json()) as { usuario: User };
}

export async function logoutUser(): Promise<boolean> {
  const res = await fetch(`${getAuthBaseUrl()}/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Erro ao fazer logout: ${res.status} ${res.statusText}`);
  }

  return true;
}

export async function refreshToken(): Promise<boolean> {
  const res = await fetch(`${getAuthBaseUrl()}/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error('Refresh falhou');
  }

  return true;
}
