import React, { type ElementType, type ReactNode } from 'react';

type TipografiaTipo = 'titulo' | 'subtitulo' | 'texto' | 'legenda';

const TAGS_PADRAO: Record<TipografiaTipo, ElementType> = {
  titulo: 'h1',
  subtitulo: 'h2',
  texto: 'p',
  legenda: 'span',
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
  const estilos: Record<TipografiaTipo, { fonte: string; peso: string; tamanho: string }> = {
    titulo: {
      fonte: 'font-montserrat',
      peso: 'font-bold',
      tamanho: 'text-4xl',
    },
    subtitulo: {
      fonte: 'font-montserrat',
      peso: 'font-medium',
      tamanho: 'text-2xl',
    },
    texto: {
      fonte: 'font-lato',
      peso: 'font-normal',
      tamanho: 'text-base',
    },
    legenda: {
      fonte: 'font-lato',
      peso: 'font-light',
      tamanho: 'text-sm',
    },
  };

  const estilo = estilos[tipo] || estilos.texto;
  const Tag = as || TAGS_PADRAO[tipo] || 'p';
  const classes = `${estilo.fonte} ${estilo.peso} ${estilo.tamanho} ${className}`;

  return <Tag className={classes}>{children}</Tag>;
}
