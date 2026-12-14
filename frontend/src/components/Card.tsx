import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, Heart, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Botao from './Botao';
import Tipografia from './Tipografia';
import { resolveAssetUrl } from '../services/apiConfig';
import type { CardProps } from '../types/models';

export interface ExtendedCardProps extends CardProps {
  validado?: boolean;
  dataFim?: string | Date;
}

export default function Card({
  variante = 'simples',
  titulo = 'Nome do edital',
  instituicao = 'Nome instituição',
  descricao = 'Descrição padrão do edital.',
  imagem,
  area = 'Outros',
  favoritoInicial = false,
  onToggleFavorito,
  validado,
  dataFim,
  _id,
}: ExtendedCardProps) {
  const favorito = favoritoInicial;
  const navigate = useNavigate();

  const prazoFormatado = dataFim
    ? new Date(dataFim).toLocaleDateString('pt-BR')
    : null;

  if (variante === 'detalhado') {
    return (
      <div className="bg-surface-card rounded-2xl shadow-sm border border-border-subtle p-6 w-[320px] sm:w-[360px] h-[330px] flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center rounded-full bg-brand-50 border border-brand-100 px-3 py-0.5 text-xs font-semibold text-brand-800">
              {area}
            </span>
            {validado !== undefined && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  validado
                    ? 'bg-emerald-50 text-success border border-emerald-200'
                    : 'bg-amber-50 text-warning border border-amber-200'
                }`}
              >
                {validado ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                {validado ? 'Verificado' : 'Em validação'}
              </span>
            )}
          </div>

          <Tipografia tipo="subtitulo" className="text-lg sm:text-xl mb-1 line-clamp-2 text-ink">
            {titulo}
          </Tipografia>

          <p className="text-xs font-medium text-ink-muted mb-3 line-clamp-1">{instituicao}</p>

          <Tipografia tipo="texto" className="text-ink-secondary text-sm line-clamp-4">
            {descricao}
          </Tipografia>
        </div>

        <div
          onClick={() => navigate(`/editais/${_id}`)}
          className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4"
        >
          <Botao className="cursor-pointer" variante="card-detalhado">
            Conhecer <ArrowRight className="w-4 h-4" />
          </Botao>

          <motion.button
            type="button"
            whileTap={{ scale: 0.86 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorito?.();
            }}
            aria-label="Favoritar"
            className="cursor-pointer p-2 rounded-full hover:bg-slate-100 transition"
          >
            <Heart
              className={`w-5 h-5 ${favorito ? 'text-danger' : 'text-ink-secondary hover:text-danger'}`}
              fill={favorito ? 'currentColor' : 'none'}
            />
          </motion.button>
        </div>
      </div>
    );
  }

  const imagemResolvida = resolveAssetUrl(imagem, 'https://via.placeholder.com/400x260?text=CInscreve');

  return (
    <div
      onClick={() => navigate(`/editais/${_id}`)}
      className="bg-surface-card rounded-2xl shadow-sm border border-border-subtle w-full max-w-[320px] min-w-[280px] h-[340px] p-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
    >
      <div className="w-full">
        <div className="relative mb-3 overflow-hidden rounded-xl bg-slate-100">
          <img
            src={imagemResolvida}
            alt={titulo}
            className="w-full h-36 object-cover transition-transform duration-300 hover:scale-105"
          />
          {validado !== undefined && (
            <span
              className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                validado
                  ? 'bg-emerald-700 text-white'
                  : 'bg-amber-700 text-white'
              }`}
            >
              {validado ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              {validado ? 'Verificado' : 'Em validação'}
            </span>
          )}
        </div>

        <Tipografia tipo="texto" as="h3" className="font-display font-bold text-ink mb-1 line-clamp-2 text-base">
          {titulo}
        </Tipografia>

        <Tipografia tipo="legenda" className="text-ink-muted line-clamp-1 block text-xs">
          {instituicao}
        </Tipografia>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
        <span className="inline-flex items-center rounded-full bg-brand-50 border border-brand-100 px-3 py-1 text-xs font-semibold text-brand-800 whitespace-nowrap">
          {area}
        </span>
        {prazoFormatado && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
            <Calendar className="w-3.5 h-3.5" />
            {prazoFormatado}
          </span>
        )}
      </div>
    </div>
  );
}
