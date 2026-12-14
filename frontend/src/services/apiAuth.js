import { API_BASE_URL } from './apiConfig';
import { getUserData } from './apiUser';

const BASE_URL = `${API_BASE_URL}/api/auth`;
const AUTH_BASE_URL = import.meta.env.VITE_AUTH_BASE_URL || BASE_URL;

export { getUserData };

export async function loginUser(email, password) {
  const res = await fetch(`${AUTH_BASE_URL}/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.erro || 'Erro ao fazer login');
  }

  return res.json();
}

export async function logoutUser() {
  const res = await fetch(`${AUTH_BASE_URL}/logout`, {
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

export const refreshToken = async () => {
  const res = await fetch(`${AUTH_BASE_URL}/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error('Refresh falhou');
  }

  return true;
};
