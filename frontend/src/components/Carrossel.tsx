import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from './Card';
import SkeletonCard from './SkeletonCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Tipografia from './Tipografia';
import Botao from './Botao';
import type { CardProps } from '../types/models';

interface CarrosselProps {
  titulo?: string;
  cards?: CardProps[];
  tipo?: 'validados' | 'nao-validados' | 'destaque' | '';
  loading?: boolean;
}

export default function Carrossel({
  titulo = '',
  cards = [],
  tipo = '',
  loading = false,
}: CarrosselProps) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollEsquerda = () => {
    if (ref.current) {
      ref.current.scrollBy({ left: -ref.current.clientWidth, behavior: 'smooth' });
    }
  };

  const scrollDireita = () => {
    if (ref.current) {
      ref.current.scrollBy({ left: ref.current.clientWidth, behavior: 'smooth' });
    }
  };

  const verMais = () => {
    if (tipo) {
      navigate('/editais', {
        state: { tipo },
      });
    }
  };

  return (
    <div className="w-full relative py-6 overflow-visible">
      <div className="flex justify-between items-center mb-6 px-4 sm:px-16">
        <Tipografia tipo="subtitulo" className="capitalize font-bold">
          {titulo}
        </Tipografia>

        {tipo && (
          <Botao
            variante="azul-medio"
            className="!w-auto !px-4 !py-2 !text-sm !h-auto translate-y-1.5 cursor-pointer"
            onClick={verMais}
          >
            Ver mais
          </Botao>
        )}
      </div>

      <div className="px-4 sm:px-16 overflow-visible relative">
        <button
          type="button"
          onClick={scrollEsquerda}
          className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white shadow-md p-3 rounded-full cursor-pointer"
          aria-label="Anterior"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>

        <button
          type="button"
          onClick={scrollDireita}
          className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white shadow-md p-3 rounded-full cursor-pointer"
          aria-label="Próximo"
        >
          <ChevronRight className="w-7 h-7" />
        </button>

        <div
          ref={ref}
          className="flex gap-8 overflow-x-auto overflow-y-visible scroll-smooth pb-4 no-scrollbar"
        >
          {loading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex-shrink-0 mt-6">
                  <SkeletonCard variante={tipo ? 'simples' : 'detalhado'} />
                </div>
              ))
            : cards.map((card, index) => (
                <div key={card._id || index} className="flex-shrink-0 mt-6">
                  <Card {...card} />
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}
