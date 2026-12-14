import React, { createContext, useState, useContext, useEffect, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getUserData } from '../services/apiUser';
import { logoutUser } from '../services/apiAuth';
import type { User } from '../types/models';

interface AuthContextValue {
  usuario: User | null;
  login: (dadosUsuario: User) => void;
  logout: () => Promise<void>;
  isAutenticado: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    async function carregarUsuario() {
      try {
        const data = await getUserData();
        if (active && data?.usuario) {
          setUsuario(data.usuario);
        }
      } catch (error) {
        console.error('Sessão não encontrada ou inválida:', error);
        if (active) setUsuario(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void carregarUsuario();

    return () => {
      active = false;
    };
  }, []);

  const login = (dadosUsuario: User) => {
    queryClient.clear();
    setUsuario(dadosUsuario);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error('Erro no logout:', err);
    } finally {
      queryClient.clear();
      setUsuario(null);
    }
  };

  const value: AuthContextValue = {
    usuario,
    login,
    logout,
    isAutenticado: Boolean(usuario),
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
