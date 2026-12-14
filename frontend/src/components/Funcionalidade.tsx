import React, { type ReactNode } from 'react';
import { Search, Heart, Bell, Users, Pencil, Folder } from 'lucide-react';
import Tipografia from './Tipografia';

type IconKey = 'lupa' | 'coracao' | 'notificacao' | 'pessoas' | 'inscrever' | 'pasta';

const icones: Record<IconKey, ReactNode> = {
  lupa: <Search className="w-24 h-24 text-zinc-800" />,
  coracao: <Heart className="w-24 h-24 text-zinc-800" />,
  notificacao: <Bell className="w-24 h-24 text-zinc-800" />,
  pessoas: <Users className="w-24 h-24 text-zinc-800" />,
  inscrever: <Pencil className="w-24 h-24 text-zinc-800" />,
  pasta: <Folder className="w-24 h-24 text-zinc-800" />,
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
    <div className={`flex flex-col items-center text-center p-6 rounded-xl w-56 h-60 bg-transparent ${className}`}>
      <div className="mb-4">{iconeFinal}</div>

      <Tipografia tipo="subtitulo">{titulo}</Tipografia>

      <Tipografia tipo="texto">{descricao}</Tipografia>
    </div>
  );
}
