import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Building2, LogOut, Mail, Phone, ShieldCheck, Tag, User as UserIcon, X } from 'lucide-react';
import Tipografia from './Tipografia';
import Botao from './Botao';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface PerfilProps {
  visivel: boolean;
  fechar: () => void;
}

export default function Perfil({ visivel, fechar }: PerfilProps) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visivel) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        fechar();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        fechar();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visivel, fechar]);

  if (!visivel) return null;

  const isAdmin = usuario?.role === 'admin';

  return (
    <motion.div
      ref={panelRef}
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.16 }}
      className="fixed top-20 right-4 sm:right-6 w-[340px] z-[9999] bg-white rounded-2xl shadow-2xl p-5 border border-slate-200 pointer-events-auto"
    >
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center">
            <UserIcon className="w-4 h-4" />
          </div>
          <div>
            <Tipografia tipo="subtitulo" className="text-base font-bold text-ink">
              Perfil da ONG
            </Tipografia>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                <ShieldCheck className="w-3 h-3" /> Moderador
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          aria-label="Fechar perfil"
          onClick={fechar}
          className="p-1.5 rounded-lg text-ink-muted hover:bg-slate-100 hover:text-ink cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="text-sm space-y-2.5 text-ink-secondary mb-5">
        <p className="flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <span className="font-medium text-ink">{usuario?.user?.name || '---'}</span>
        </p>
        <p className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <span className="truncate">{usuario?.user?.email || usuario?.email || '---'}</span>
        </p>
        <p className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <span>{usuario?.ngo?.name || '---'}</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <span>{usuario?.ngo?.contact_phone || '---'}</span>
        </p>
        <p className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <span>{usuario?.ngo?.causes?.[0]?.name || '---'}</span>
        </p>
      </div>

      <div className="space-y-2">
        {isAdmin && (
          <Botao
            variante="outline"
            className="w-full"
            onClick={() => {
              navigate('/moderacao');
              fechar();
            }}
          >
            <ShieldCheck className="w-4 h-4" /> Fila de Moderação
          </Botao>
        )}

        <Botao
          variante="vermelho"
          className="w-full"
          onClick={async () => {
            await logout();
            navigate('/login');
            fechar();
          }}
        >
          <LogOut className="w-4 h-4" /> Sair da conta
        </Botao>
      </div>
    </motion.div>
  );
}
