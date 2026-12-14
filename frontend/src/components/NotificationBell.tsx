import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Calendar, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getUserAlertas } from '../services/apiUser';
import { useAuth } from '../contexts/AuthContext';

export default function NotificationBell() {
  const { isAutenticado } = useAuth();
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['userAlertas'],
    queryFn: getUserAlertas,
    enabled: isAutenticado,
    staleTime: 60 * 1000,
  });

  useEffect(() => {
    if (!aberto) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAberto(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAberto(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [aberto]);

  if (!isAutenticado) return null;

  const alertas = data?.alertas || [];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setAberto((prev) => !prev)}
        className="relative focus:outline-none cursor-pointer p-2 rounded-xl hover:bg-slate-100 transition"
        aria-label="Alertas de prazos"
        aria-expanded={aberto}
      >
        <Bell className={`w-5 h-5 ${aberto ? 'text-brand-700' : 'text-ink-secondary'}`} />
        {alertas.length > 0 && (
          <span className="absolute top-0.5 right-0.5 bg-danger text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
            {alertas.length}
          </span>
        )}
      </button>

      <AnimatePresence>
        {aberto && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50"
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h3 className="font-display text-sm font-bold text-ink">Prazos próximos (7 dias)</h3>
              <button
                type="button"
                aria-label="Fechar alertas"
                onClick={() => setAberto(false)}
                className="text-ink-muted hover:text-ink p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {alertas.length === 0 ? (
              <p className="text-xs text-ink-muted py-3 text-center">
                Nenhum edital acompanhado encerra nos próximos 7 dias.
              </p>
            ) : (
              <ul className="space-y-2 max-h-64 overflow-y-auto">
                {alertas.map((alerta) => (
                  <li key={alerta._id}>
                    <button
                      type="button"
                      onClick={() => {
                        setAberto(false);
                        navigate(`/editais/${alerta._id}`);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-brand-50 transition cursor-pointer border border-slate-100"
                    >
                      <p className="text-xs font-semibold text-brand-900 line-clamp-1">{alerta.nome}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-warning">
                        <Calendar className="w-3 h-3" />
                        Encerra em {new Date(alerta.periodoInscricao.fim).toLocaleDateString('pt-BR')}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
