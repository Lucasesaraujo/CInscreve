import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getUserAlertas } from '../services/apiUser';
import { useAuth } from '../contexts/AuthContext';

export default function NotificationBell() {
  const { isAutenticado } = useAuth();
  const [aberto, setAberto] = useState(false);
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['userAlertas'],
    queryFn: getUserAlertas,
    enabled: isAutenticado,
    staleTime: 60 * 1000,
  });

  if (!isAutenticado) return null;

  const alertas = data?.alertas || [];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAberto((prev) => !prev)}
        className="relative focus:outline-none cursor-pointer p-2 rounded-full hover:bg-gray-100"
        aria-label="Alertas de prazos"
      >
        <Bell className={`w-6 h-6 ${aberto ? 'text-blue-800' : 'text-gray-700'}`} />
        {alertas.length > 0 && (
          <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {alertas.length}
          </span>
        )}
      </button>

      {aberto && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-50">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-gray-800">Prazos próximos (7 dias)</h3>
            <button
              type="button"
              onClick={() => setAberto(false)}
              className="text-xs text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              Fechar
            </button>
          </div>
          {alertas.length === 0 ? (
            <p className="text-xs text-gray-500 py-2">
              Nenhum edital marcado com prazo próximo.
            </p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto">
              {alertas.map((alerta) => (
                <li key={alerta._id}>
                  <button
                    type="button"
                    onClick={() => {
                      setAberto(false);
                      navigate(`/editais/${alerta._id}`);
                    }}
                    className="w-full text-left p-2 rounded-md hover:bg-blue-50 transition cursor-pointer border border-gray-100"
                  >
                    <p className="text-xs font-semibold text-blue-900 line-clamp-1">{alerta.nome}</p>
                    <p className="text-[11px] text-gray-600">
                      Encerra em {new Date(alerta.periodoInscricao.fim).toLocaleDateString()}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
