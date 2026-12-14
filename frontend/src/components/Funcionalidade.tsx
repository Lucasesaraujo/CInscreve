import React, { type ReactNode } from 'react';
import { Search, Heart, Bell, Users, Pencil, Folder } from 'lucide-react';
import Tipografia from './Tipografia';

type IconKey = 'lupa' | 'coracao' | 'notificacao' | 'pessoas' | 'inscrever' | 'pasta';

const icones: Record<IconKey, ReactNode> = {
  lupa: <Search className="w-7 h-7 text-brand-700" />,
  coracao: <Heart className="w-7 h-7 text-brand-700" />,
  notificacao: <Bell className="w-7 h-7 text-brand-700" />,
  pessoas: <Users className="w-7 h-7 text-brand-700" />,
  inscrever: <Pencil className="w-7 h-7 text-brand-700" />,
  pasta: <Folder className="w-7 h-7 text-brand-700" />,
};

interface FuncionalidadeProps {
  titulo?: string;
  descricao?: string;
  icone?: IconKey;
  iconeCustomizado?: ReactNode;
  className?: string;
}

export default function Funcionalidade({
  titulo = 'titulo',
  descricao = 'descricao do bloco',
  icone = 'lupa',
  iconeCustomizado = null,
  className = '',
}: FuncionalidadeProps) {
  const iconeFinal = iconeCustomizado || icones[icone] || icones.lupa;

  return (
    <div
      className={`flex flex-col items-start text-left p-6 rounded-2xl bg-white border border-border-subtle shadow-xs hover:shadow-md transition ${className}`}
    >
      <div className="mb-4 w-12 h-12 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center">
        {iconeFinal}
      </div>

      <Tipografia tipo="subtitulo" as="h3" className="text-lg font-bold mb-1.5 text-ink">
        {titulo}
      </Tipografia>

      <Tipografia tipo="texto" className="text-sm text-ink-secondary">
        {descricao}
      </Tipografia>
    </div>
  );
}
