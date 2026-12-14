import { useEffect } from 'react';
import { refreshToken } from '../services/apiAuth';
import { useAuth } from '../contexts/AuthContext';

const AutoRefresh = () => {
  const { isAutenticado } = useAuth();

  useEffect(() => {
    if (!isAutenticado) return;

    const tentarRenovar = async () => {
      try {
        await refreshToken();
      } catch {
        // Silencioso; AuthContext trata sessões expiradas na próxima interação
      }
    };

    const interval = setInterval(() => {
      tentarRenovar();
    }, 1000 * 60 * 50);

    return () => clearInterval(interval);
  }, [isAutenticado]);

  return null;
};

export default AutoRefresh;
