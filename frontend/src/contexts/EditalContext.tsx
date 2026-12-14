import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext';
import { toggleFavoritoEdital } from '../services/apiEditais';
import type { Edital } from '../types/models';

interface EditalContextValue {
  favoritos: string[];
  toggleFavorito: (editalId: string) => Promise<{ mensagem: string; favoritos: Array<string | Edital> }>;
  isFavorito: (editalId: string) => boolean;
}

const EditalContext = createContext<EditalContextValue | null>(null);

export function EditalProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!usuario) {
      setFavoritos([]);
      return;
    }

    const ids = (usuario.favoritos || [])
      .map((fav) => (typeof fav === 'string' ? fav : fav?._id))
      .filter((id): id is string => Boolean(id));
    setFavoritos(ids);
  }, [usuario]);

  const toggleFavorito = async (editalId: string) => {
    if (!usuario) {
      throw new Error('Você precisa estar logado para favoritar um edital!');
    }

    const data = await toggleFavoritoEdital(editalId);
    if (Array.isArray(data?.favoritos)) {
      setFavoritos(
        data.favoritos
          .map((fav) => (typeof fav === 'string' ? fav : fav?._id))
          .filter((id): id is string => Boolean(id))
      );
    } else {
      setFavoritos((prev) =>
        prev.includes(editalId)
          ? prev.filter((id) => id !== editalId)
          : [...prev, editalId]
      );
    }

    void queryClient.invalidateQueries({ queryKey: ['userFavoritos'] });
    void queryClient.invalidateQueries({ queryKey: ['edital', editalId] });

    return data;
  };

  const isFavorito = (editalId: string) => Boolean(favoritos?.includes(editalId));

  return (
    <EditalContext.Provider value={{ favoritos, toggleFavorito, isFavorito }}>
      {children}
    </EditalContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEdital(): EditalContextValue {
  const context = useContext(EditalContext);
  if (!context) {
    throw new Error('useEdital deve ser usado dentro de um EditalProvider');
  }
  return context;
}
