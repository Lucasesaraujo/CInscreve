import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { toggleFavoritoEdital } from '../services/apiEditais';

const EditalContext = createContext();

export function EditalProvider({ children }) {
  const { usuario } = useAuth();
  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {
    if (!usuario) {
      setFavoritos([]);
      return;
    }

    const ids = (usuario.favoritos || []).map((fav) =>
      typeof fav === 'string' ? fav : fav?._id
    ).filter(Boolean);
    setFavoritos(ids);
  }, [usuario]);

  const toggleFavorito = async (editalId) => {
    if (!usuario) {
      throw new Error('Você precisa estar logado para favoritar um edital!');
    }

    const data = await toggleFavoritoEdital(editalId);
    if (Array.isArray(data?.favoritos)) {
      setFavoritos(
        data.favoritos.map((fav) => (typeof fav === 'string' ? fav : fav?._id)).filter(Boolean)
      );
    } else {
      setFavoritos((prev) =>
        prev.includes(editalId)
          ? prev.filter((id) => id !== editalId)
          : [...prev, editalId]
      );
    }
    return data;
  };

  const isFavorito = (editalId) => Boolean(favoritos?.includes(editalId));

  return (
    <EditalContext.Provider value={{ favoritos, toggleFavorito, isFavorito }}>
      {children}
    </EditalContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEdital() {
  const context = useContext(EditalContext);
  if (!context) {
    throw new Error('useEdital deve ser usado dentro de um EditalProvider');
  }
  return context;
}
