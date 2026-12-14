import React, { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import Footer from '../components/Footer';
import Tipografia from '../components/Tipografia';
import Botao from '../components/Botao';
import Carrossel from '../components/Carrossel';
import Funcionalidade from '../components/Funcionalidade';
import type { ExtendedCardProps } from '../components/Card';
import Logo from '../assets/editais2.webp';
import { getEditaisNaoValidados } from '../services/apiEditais';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEdital } from '../contexts/EditalContext';
import { useToast } from '../contexts/ToastContext';

export default function Home() {
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  const { isAutenticado } = useAuth();
  const { isFavorito, toggleFavorito } = useEdital();
  const { mostrarErro, mostrarSucesso } = useToast();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['editais', 'nao-validados', 'home'],
    queryFn: () => getEditaisNaoValidados(12),
  });

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleToggleFavoritoCard = async (editalId: string) => {
    try {
      const res = await toggleFavorito(editalId);
      mostrarSucesso(res.mensagem);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao favoritar edital.';
      mostrarErro(message);
    }
  };

  const cards: ExtendedCardProps[] = (data?.editais || []).map((edital) => ({
    variante: 'detalhado',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    area: edital.categoria || 'Outros',
    validado: edital.validado,
    _id: edital._id || 'Erro',
    favoritoInicial: isFavorito(edital._id),
    onToggleFavorito: () => {
      void handleToggleFavoritoCard(edital._id);
    },
  }));

  const handleSugerir = () => {
    if (!isAutenticado) {
      mostrarErro('Você precisa estar logado para sugerir um edital!');
      redirectTimerRef.current = setTimeout(() => {
        navigate('/login');
      }, 1800);
      return;
    }
    navigate('/sugerir');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink pt-16">
      {/* Hero em Grid 12 Colunas */}
      <section className="bg-gradient-to-br from-brand-50 via-white to-slate-50 border-b border-border-subtle py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3.5 py-1 text-xs font-bold text-brand-900">
              <Sparkles className="w-3.5 h-3.5 text-brand-700" />
              Plataforma colaborativa para ONGs
            </span>

            <Tipografia tipo="display">
              Sua ponte entre oportunidades e impacto social.
            </Tipografia>

            <Tipografia tipo="texto" className="text-lg text-ink-secondary max-w-xl">
              O CInscreve oferece a você um ambiente unificado onde você pode buscar, validar comunitariamente e acompanhar editais de seu interesse.
            </Tipografia>

            <div className="flex flex-wrap gap-4 pt-2">
              <Botao onClick={() => navigate('/editais')} variante="azul-escuro" className="px-6 py-3">
                Ver editais <ArrowRight className="w-4 h-4" />
              </Botao>
              <Botao onClick={handleSugerir} variante="outline" className="px-6 py-3">
                Sugerir editais
              </Botao>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" /> Validação colaborativa
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" /> Alertas de prazo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" /> Busca por área de atuação
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-border-subtle aspect-[4/3] bg-slate-100">
              <img src={Logo} alt="imagem de destaque" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Editais aguardando validação */}
      <section className="py-14 sm:py-16 bg-brand-50/50 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6">
            <Tipografia tipo="overline">Curadoria Comunitária</Tipografia>
            <Tipografia tipo="titulo" as="h2" className="mt-1 mb-2">
              Juntos, construímos uma base confiável.
            </Tipografia>
            <Tipografia tipo="texto" className="text-ink-secondary">
              Conheça os editais aguardando validação. Você conhece a realidade — sua confirmação faz a diferença.
            </Tipografia>
          </div>

          {isError ? (
            <div className="rounded-2xl bg-white border border-red-200 p-8 text-center">
              <p className="text-danger font-semibold mb-3">Erro ao carregar editais em validação.</p>
              <Botao variante="azul-escuro" onClick={() => void refetch()}>
                Tentar novamente
              </Botao>
            </div>
          ) : (
            <Carrossel cards={cards} loading={isLoading} />
          )}
        </div>
      </section>

      {/* Recursos / Funcionalidades */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Tipografia tipo="overline">Como funciona</Tipografia>
            <Tipografia tipo="titulo" as="h2" className="mt-1 mb-3">
              Recursos que simplificam seu dia a dia
            </Tipografia>
            <Tipografia tipo="texto" className="text-ink-muted">
              Conheça nossas ferramentas para acelerar a captação de recursos da sua organização.
            </Tipografia>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Funcionalidade icone="lupa" titulo="Busque" descricao="Encontre editais alinhados para transformar sua organização." />
            <Funcionalidade icone="inscrever" titulo="Inscreva-se" descricao="Acesse o edital completo, prazos e materiais complementares." />
            <Funcionalidade icone="pessoas" titulo="Valide" descricao="Contribua para uma base mais confiável junto com outras ONGs." />
            <Funcionalidade icone="coracao" titulo="Favorite" descricao="Salve os editais mais relevantes para acessar rapidamente." />
            <Funcionalidade icone="pasta" titulo="Explore" descricao="Filtre oportunidades por área de atuação e prazos abertos." />
            <Funcionalidade icone="notificacao" titulo="Acompanhe" descricao="Receba alertas visuais dos editais que estão prestes a encerrar." />
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-brand-900 text-white px-6 py-12 sm:px-12 sm:py-16 text-center shadow-lg">
            <Tipografia tipo="titulo" as="h2" className="text-white mb-3">
              Conecte-se às oportunidades certas
            </Tipografia>
            <p className="text-slate-200 max-w-2xl mx-auto text-base sm:text-lg mb-8">
              Descubra editais alinhados com sua ONG, salve favoritos e acompanhe os prazos no momento certo.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Botao
                onClick={() => navigate('/editais')}
                className="!bg-white !text-brand-900 hover:!bg-slate-100 px-6 py-3"
              >
                Ver editais
              </Botao>
              <Botao
                onClick={handleSugerir}
                className="!bg-brand-700 !text-white hover:!bg-brand-600 border border-white/20 px-6 py-3"
              >
                Sugerir editais
              </Botao>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
