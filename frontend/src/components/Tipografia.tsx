import React, { type ElementType, type ReactNode } from 'react';

type TipografiaTipo = 'display' | 'titulo' | 'subtitulo' | 'texto' | 'legenda' | 'overline';

const TAGS_PADRAO: Record<TipografiaTipo, ElementType> = {
  display: 'h1',
  titulo: 'h1',
  subtitulo: 'h2',
  texto: 'p',
  legenda: 'span',
  overline: 'span',
};

interface TipografiaProps {
  children: ReactNode;
  tipo?: TipografiaTipo;
  as?: ElementType;
  className?: string;
}

export default function Tipografia({
  children,
  tipo = 'titulo',
  as,
  className = '',
}: TipografiaProps) {
  const estilos: Record<TipografiaTipo, string> = {
    display: 'font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-tight text-ink',
    titulo: 'font-display font-bold text-3xl sm:text-4xl tracking-tight leading-tight text-ink',
    subtitulo: 'font-display font-semibold text-xl sm:text-2xl tracking-tight leading-snug text-ink',
    texto: 'font-sans font-normal text-base leading-relaxed text-ink-secondary',
    legenda: 'font-sans font-medium text-sm leading-normal text-ink-muted',
    overline: 'font-sans font-semibold text-xs uppercase tracking-wider text-brand-700',
  };

  const estilo = estilos[tipo] || estilos.texto;
  const Tag = as || TAGS_PADRAO[tipo] || 'p';

  return <Tag className={`${estilo} ${className}`}>{children}</Tag>;
}
