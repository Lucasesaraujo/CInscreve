import React, { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Heart, Check, X, User, Loader2 } from 'lucide-react';

type BotaoVariante =
  | 'azul-claro'
  | 'azul-medio'
  | 'azul-escuro'
  | 'outline'
  | 'texto'
  | 'card-simples'
  | 'card-detalhado'
  | 'vermelho'
  | 'cinza'
  | 'sim'
  | 'nao'
  | 'perfil'
  | 'login';

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  variante?: BotaoVariante;
  className?: string;
  favoritar?: boolean;
  ativo?: boolean;
  loading?: boolean;
}

export default function Botao({
  children,
  variante = 'azul-medio',
  className = '',
  favoritar = false,
  onClick,
  ativo = false,
  loading = false,
  disabled,
  ...props
}: BotaoProps) {
  const base =
    'rounded-xl px-5 py-2.5 transition-all duration-150 inline-flex items-center justify-center gap-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer';

  const estilos: Record<BotaoVariante, string> = {
    'azul-claro': 'bg-brand-700 text-white hover:bg-brand-800 shadow-xs',
    'azul-medio': 'bg-brand-700 text-white hover:bg-brand-800 shadow-xs',
    'azul-escuro': 'bg-brand-900 text-white hover:bg-brand-950 shadow-sm',
    outline: 'border border-brand-700 text-brand-700 bg-white hover:bg-brand-50',
    texto: 'text-ink hover:text-brand-700 hover:bg-slate-100',
    'card-simples': 'bg-brand-50 text-brand-800 border border-brand-100 px-3 py-1 text-xs rounded-full',
    'card-detalhado': 'bg-brand-900 text-white hover:bg-brand-950 px-4 py-2 text-sm',
    vermelho: 'bg-danger text-white hover:bg-red-800 shadow-xs',
    cinza: 'bg-slate-100 text-ink hover:bg-slate-200 border border-slate-200',
    sim: 'bg-success text-white hover:bg-emerald-800 px-4 py-2.5 shadow-xs',
    nao: 'bg-danger text-white hover:bg-red-800 px-4 py-2.5 shadow-xs',
    perfil: 'bg-slate-100 hover:bg-slate-200 rounded-full w-11 h-11 p-0 text-ink',
    login: 'bg-brand-700 text-white hover:bg-brand-800 px-5 py-2.5',
  };

  const iconesPadrao: Partial<Record<BotaoVariante, ReactNode>> = {
    sim: <Check className="h-4 w-4" />,
    nao: <X className="h-4 w-4" />,
    perfil: <User className="h-5 w-5" />,
  };

  const estiloFinal = `${base} ${estilos[variante] || ''} ${className}`;

  if (favoritar) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        className={`${base} bg-white border border-slate-200 hover:bg-slate-50 flex-col px-4 py-3 text-ink`}
        {...props}
      >
        {ativo ? (
          <Heart className="h-5 w-5 text-danger" fill="currentColor" />
        ) : (
          <Heart className="h-5 w-5 text-ink-secondary" />
        )}
        <span className="text-xs font-semibold">{ativo ? 'Favorito' : 'Favoritar'}</span>
      </button>
    );
  }

  return (
    <button className={estiloFinal} onClick={onClick} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : iconesPadrao[variante] || null}
      {children && <span className="inline-flex items-center gap-2 text-center">{children}</span>}
    </button>
  );
}
