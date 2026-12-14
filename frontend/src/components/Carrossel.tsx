import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Card, { type ExtendedCardProps } from './Card';
import SkeletonCard from './SkeletonCard';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import Tipografia from './Tipografia';

interface CarrosselProps {
  titulo?: string;
  cards?: ExtendedCardProps[];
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
      ref.current.scrollBy({ left: -ref.current.clientWidth * 0.85, behavior: 'smooth' });
    }
  };

  const scrollDireita = () => {
    if (ref.current) {
      ref.current.scrollBy({ left: ref.current.clientWidth * 0.85, behavior: 'smooth' });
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
    <div className="w-full relative py-4">
      {(titulo || tipo) && (
        <div className="flex justify-between items-center mb-5 gap-4">
          {titulo && (
            <Tipografia tipo="subtitulo" className="font-bold text-ink">
              {titulo}
            </Tipografia>
          )}

          {tipo && (
            <button
              type="button"
              onClick={verMais}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900 cursor-pointer transition"
            >
              Ver mais <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      <div className="relative group">
        <button
          type="button"
          onClick={scrollEsquerda}
          className="hidden md:flex items-center justify-center absolute -left-4 top-1/2 -translate-y-1/2 z-20 bg-white border border-slate-200 text-ink shadow-md hover:bg-slate-50 w-10 h-10 rounded-full cursor-pointer transition"
          aria-label="Anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={scrollDireita}
          className="hidden md:flex items-center justify-center absolute -right-4 top-1/2 -translate-y-1/2 z-20 bg-white border border-slate-200 text-ink shadow-md hover:bg-slate-50 w-10 h-10 rounded-full cursor-pointer transition"
          aria-label="Próximo"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div
          ref={ref}
          className="flex gap-6 overflow-x-auto scroll-smooth pb-3 pt-1 no-scrollbar"
        >
          {loading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex-shrink-0">
                  <SkeletonCard variante={tipo ? 'simples' : 'detalhado'} />
                </div>
              ))
            : cards.map((card, index) => (
                <div key={card._id || index} className="flex-shrink-0">
                  <Card {...card} />
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}
