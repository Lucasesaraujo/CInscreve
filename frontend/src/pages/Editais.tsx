import React, { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  buscarEditais,
  getEditaisValidados,
  getEditaisDestaque,
  getEditaisNaoValidados,
} from '../services/apiEditais';
import { CATEGORIAS, resolveAssetUrl } from '../services/apiConfig';
import { useLocation, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Input from '../components/Input';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import Card, { type ExtendedCardProps } from '../components/Card';
import Carrossel from '../components/Carrossel';
import SkeletonCard from '../components/SkeletonCard';
import { RotateCcw, Search, X } from 'lucide-react';
import Logo from '../assets/editais.webp';
import type { Edital } from '../types/models';

const PAGE_SIZE = 9;

function formatarEditalParaCard(edital: Edital): ExtendedCardProps {
  return {
    variante: 'simples',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    imagem: resolveAssetUrl(edital.imagem?.[0], 'https://via.placeholder.com/400x260?text=CInscreve'),
    area: edital.categoria || 'Outros',
    validado: edital.validado,
    dataFim: edital.periodoInscricao?.fim,
    _id: edital._id || 'Erro',
  };
}

export default function EditalPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const tipoInicial = (location.state as { tipo?: string } | null)?.tipo || '';

  const [tipoAtivo, setTipoAtivo] = useState(tipoInicial);
  const [termoBusca, setTermoBuscado] = useState('');
  const [termoDebounced, setTermoDebounced] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('');

  useEffect(() => {
    setTipoAtivo(tipoInicial);
  }, [tipoInicial]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTermoDebounced(termoBusca.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [termoBusca]);

  const emModoFiltro = Boolean(termoDebounced || categoriaSelecionada || tipoAtivo);

  const { data: validadosData, isLoading: loadingValidados, isError: errValidados } = useQuery({
    queryKey: ['editais', 'validados'],
    queryFn: () => getEditaisValidados(12),
    enabled: !emModoFiltro,
  });

  const { data: destaqueData, isLoading: loadingDestaque, isError: errDestaque } = useQuery({
    queryKey: ['editais', 'destaque'],
    queryFn: () => getEditaisDestaque(6),
    enabled: !emModoFiltro,
  });

  const { data: naoValidadosData, isLoading: loadingNaoValidados, isError: errNaoValidados } = useQuery({
    queryKey: ['editais', 'nao-validados'],
    queryFn: () => getEditaisNaoValidados(12),
    enabled: !emModoFiltro,
  });

  const {
    data: buscaInfiniteData,
    isLoading: loadingBusca,
    isError: isBuscaError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch: refetchBusca,
  } = useInfiniteQuery({
    queryKey: ['editais', 'busca', termoDebounced, categoriaSelecionada, tipoAtivo],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      if (tipoAtivo && !termoDebounced && !categoriaSelecionada) {
        if (tipoAtivo === 'destaque') {
          return getEditaisDestaque(24);
        }
        return buscarEditais(
          { validado: tipoAtivo === 'validados' },
          { page: pageParam, limit: PAGE_SIZE }
        );
      }

      return buscarEditais(
        {
          nome: termoDebounced || undefined,
          area: categoriaSelecionada || undefined,
        },
        { page: pageParam, limit: PAGE_SIZE }
      );
    },
    getNextPageParam: (lastPage) =>
      lastPage.paginaAtual < lastPage.totalPaginas ? lastPage.paginaAtual + 1 : undefined,
    enabled: emModoFiltro,
  });

  const resultadosFiltrados: ExtendedCardProps[] = (() => {
    if (!buscaInfiniteData?.pages) return [];
    const mapa = new Map<string, ExtendedCardProps>();
    buscaInfiniteData.pages.forEach((page) => {
      page.editais.forEach((edital) => {
        mapa.set(edital._id, formatarEditalParaCard(edital));
      });
    });
    return Array.from(mapa.values());
  })();

  const totalResultados = buscaInfiniteData?.pages?.[0]?.total ?? resultadosFiltrados.length;

  const limparFiltros = () => {
    setTermoBuscado('');
    setTermoDebounced('');
    setCategoriaSelecionada('');
    setTipoAtivo('');
  };

  const cardsValidados = (validadosData?.editais || []).map(formatarEditalParaCard);
  const cardsDestaque = (destaqueData?.editais || []).map(formatarEditalParaCard);
  const cardsNaoValidados = (naoValidadosData?.editais || []).map(formatarEditalParaCard);

  return (
    <section className="flex flex-col text-ink w-full min-h-screen bg-surface pt-16">
      {/* Hero de Busca */}
      <section className="w-full bg-gradient-to-br from-brand-50 via-white to-slate-50 border-b border-border-subtle py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Tipografia tipo="overline">Catálogo de Oportunidades</Tipografia>
            <Tipografia tipo="display" className="text-3xl sm:text-5xl">
              Oportunidades diversas em um só lugar
            </Tipografia>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex flex-1 items-center gap-2">
                <Input
                  tipo="text"
                  valor={termoBusca}
                  onChange={(e) => setTermoBuscado(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setTermoDebounced(termoBusca.trim());
                    }
                  }}
                  placeholder="Buscar por nome, instituição ou tema..."
                  tamanho="pesquisa"
                  containerClassName="flex-1"
                />
                <Botao
                  variante="azul-escuro"
                  className="h-[42px] px-4"
                  onClick={() => setTermoDebounced(termoBusca.trim())}
                  aria-label="Pesquisar"
                >
                  <Search className="w-4 h-4" />
                </Botao>
              </div>

              <select
                aria-label="Filtrar por área"
                className="h-[42px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-ink cursor-pointer focus:ring-2 focus:ring-brand-700"
                value={categoriaSelecionada}
                onChange={(e) => setCategoriaSelecionada(e.target.value)}
              >
                <option value="">Todas as áreas</option>
                {CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Chips de Acesso Rápido */}
            <div className="flex flex-wrap items-center gap-2">
              {['Tecnologia', 'Cultura', 'Educação', 'Meio Ambiente', 'Saúde'].map((cat) => {
                const selected = categoriaSelecionada === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoriaSelecionada(selected ? '' : cat)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer border ${
                      selected
                        ? 'bg-brand-900 text-white border-brand-900'
                        : 'bg-white text-ink-secondary border-slate-200 hover:border-brand-700 hover:text-brand-800'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

              {emModoFiltro && (
                <button
                  type="button"
                  onClick={limparFiltros}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-danger bg-red-50 border border-red-200 hover:bg-red-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Limpar filtros
                </button>
              )}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-border-subtle shadow-md h-64">
              <img
                src={Logo}
                alt="Ilustração da página de editais"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {emModoFiltro ? (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <Tipografia tipo="subtitulo" className="font-bold">
                  {tipoAtivo === 'validados' && !termoDebounced && !categoriaSelecionada && 'Editais validados'}
                  {tipoAtivo === 'destaque' && !termoDebounced && !categoriaSelecionada && 'Editais em destaque'}
                  {tipoAtivo === 'nao-validados' && !termoDebounced && !categoriaSelecionada && 'Editais esperando validação'}
                  {(termoDebounced || categoriaSelecionada || !tipoAtivo) && 'Editais encontrados'}
                </Tipografia>
                {!loadingBusca && !isBuscaError && (
                  <p className="text-sm text-ink-muted mt-0.5">
                    {totalResultados} {totalResultados === 1 ? 'resultado encontrado' : 'resultados encontrados'}
                  </p>
                )}
              </div>
            </div>

            {loadingBusca ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <SkeletonCard key={idx} />
                ))}
              </div>
            ) : isBuscaError ? (
              <div className="rounded-2xl bg-white border border-red-200 p-10 text-center">
                <p className="text-danger font-semibold mb-4">
                  Não foi possível carregar os editais. Verifique sua conexão.
                </p>
                <Botao variante="azul-escuro" onClick={() => void refetchBusca()}>
                  <RotateCcw className="w-4 h-4" /> Tentar novamente
                </Botao>
              </div>
            ) : resultadosFiltrados.length === 0 ? (
              <div className="rounded-2xl bg-white border border-border-subtle p-12 text-center space-y-4">
                <p className="font-display text-lg font-bold text-ink">
                  Nenhum edital encontrado para os filtros atuais
                </p>
                <p className="text-sm text-ink-muted max-w-md mx-auto">
                  Tente ajustar o termo de busca, remover a área selecionada ou contribuir sugerindo uma nova oportunidade.
                </p>
                <div className="flex justify-center gap-3">
                  <Botao variante="cinza" onClick={limparFiltros}>
                    Limpar filtros
                  </Botao>
                  <Botao variante="azul-escuro" onClick={() => navigate('/sugerir')}>
                    Sugerir edital
                  </Botao>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
                  {resultadosFiltrados.map((edital) => (
                    <Card key={edital._id} {...edital} />
                  ))}
                </div>

                {hasNextPage && (
                  <div className="flex justify-center mt-12">
                    <Botao
                      variante="azul-escuro"
                      loading={isFetchingNextPage}
                      onClick={() => void fetchNextPage()}
                    >
                      {isFetchingNextPage ? 'Carregando...' : 'Carregar mais editais'}
                    </Botao>
                  </div>
                )}
              </>
            )}
          </section>
        ) : (
          <div className="space-y-10">
            {(errDestaque || errValidados || errNaoValidados) && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm font-medium text-warning">
                Algumas seções não puderam ser carregadas no momento. Tente atualizar a página.
              </div>
            )}
            <Carrossel titulo="Editais em Destaque" cards={cardsDestaque} tipo="destaque" loading={loadingDestaque} />
            <Carrossel titulo="Editais Validados" cards={cardsValidados} tipo="validados" loading={loadingValidados} />
            <Carrossel
              titulo="Editais esperando validação"
              cards={cardsNaoValidados}
              tipo="nao-validados"
              loading={loadingNaoValidados}
            />
          </div>
        )}
      </main>

      <Footer />
    </section>
  );
}
