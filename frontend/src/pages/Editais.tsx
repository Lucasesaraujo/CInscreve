import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  buscarEditais,
  getEditaisValidados,
  getEditaisDestaque,
  getEditaisNaoValidados,
} from '../services/apiEditais';
import { CATEGORIAS, resolveAssetUrl } from '../services/apiConfig';
import { useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import Input from '../components/Input';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import Card from '../components/Card';
import Carrossel from '../components/Carrossel';
import SkeletonCard from '../components/SkeletonCard';
import { Search, ChevronDown } from 'lucide-react';
import Logo from '../assets/editais.webp';
import type { CardProps, Edital } from '../types/models';

const PAGE_SIZE = 9;

function formatarEditalParaCard(edital: Edital): CardProps {
  return {
    variante: 'simples',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    imagem: resolveAssetUrl(edital.imagem?.[0], 'https://via.placeholder.com/400x300'),
    area: edital.categoria || 'Outros',
    _id: edital._id || 'Erro',
  };
}

export default function EditalPage() {
  const location = useLocation();
  const tipoRecebido = (location.state as { tipo?: string } | null)?.tipo || '';

  const [termoBusca, setTermoBuscado] = useState('');
  const [termoDebounced, setTermoDebounced] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('');
  const [paginaBusca, setPaginaBusca] = useState(1);
  const [acumuladosBusca, setAcumuladosBusca] = useState<CardProps[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTermoDebounced(termoBusca.trim());
      setPaginaBusca(1);
      setAcumuladosBusca([]);
    }, 350);
    return () => clearTimeout(timer);
  }, [termoBusca]);

  const emModoFiltro = Boolean(termoDebounced || categoriaSelecionada || tipoRecebido);

  const { data: validadosData, isLoading: loadingValidados } = useQuery({
    queryKey: ['editais', 'validados'],
    queryFn: () => getEditaisValidados(12),
    enabled: !emModoFiltro,
  });

  const { data: destaqueData, isLoading: loadingDestaque } = useQuery({
    queryKey: ['editais', 'destaque'],
    queryFn: () => getEditaisDestaque(6),
    enabled: !emModoFiltro,
  });

  const { data: naoValidadosData, isLoading: loadingNaoValidados } = useQuery({
    queryKey: ['editais', 'nao-validados'],
    queryFn: () => getEditaisNaoValidados(12),
    enabled: !emModoFiltro,
  });

  const { data: buscaData, isLoading: loadingBusca } = useQuery({
    queryKey: ['editais', 'busca', termoDebounced, categoriaSelecionada, tipoRecebido, paginaBusca],
    queryFn: async () => {
      if (tipoRecebido && !termoDebounced && !categoriaSelecionada) {
        if (tipoRecebido === 'destaque') {
          return getEditaisDestaque(24);
        }
        return buscarEditais(
          { validado: tipoRecebido === 'validados' },
          { page: paginaBusca, limit: PAGE_SIZE }
        );
      }

      return buscarEditais(
        {
          nome: termoDebounced || undefined,
          area: categoriaSelecionada || undefined,
        },
        { page: paginaBusca, limit: PAGE_SIZE }
      );
    },
    enabled: emModoFiltro,
  });

  useEffect(() => {
    if (!buscaData?.editais) return;
    const novosCards = buscaData.editais.map(formatarEditalParaCard);

    if (paginaBusca === 1) {
      setAcumuladosBusca(novosCards);
      return;
    }

    setAcumuladosBusca((prev) => {
      const mapa = new Map<string, CardProps>();
      [...prev, ...novosCards].forEach((c) => {
        if (c._id) mapa.set(c._id, c);
      });
      return Array.from(mapa.values());
    });
  }, [buscaData, paginaBusca]);

  const temMaisPaginas = Boolean(buscaData && paginaBusca < buscaData.totalPaginas);

  const cardsValidados = (validadosData?.editais || []).map(formatarEditalParaCard);
  const cardsDestaque = (destaqueData?.editais || []).map(formatarEditalParaCard);
  const cardsNaoValidados = (naoValidadosData?.editais || []).map(formatarEditalParaCard);

  const statusMensagem = (() => {
    if (termoDebounced || categoriaSelecionada) {
      if (!loadingBusca && acumuladosBusca.length === 0) {
        return 'Nenhum edital encontrado com os critérios selecionados.';
      }
      return `Resultados para: ${termoDebounced || 'sem termo'} + área: ${categoriaSelecionada || 'todas'}`;
    }
    if (tipoRecebido === 'validados') return 'Editais do tipo: Validados';
    if (tipoRecebido === 'destaque') return 'Editais do tipo: Em destaque';
    if (tipoRecebido === 'nao-validados') return 'Editais do tipo: Não validados';
    return '';
  })();

  return (
    <section className="relative text-zinc-800 w-full min-h-screen bg-[#C7E5FD] pt-16">
      <section className="w-full bg-[#f0f7fd] py-16 md:py-24 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center gap-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="w-full md:w-1/2 z-10">
            <Tipografia tipo="titulo" className="mb-6 text-gray-800 text-3xl sm:text-5xl">
              Oportunidades diversas em um só lugar
            </Tipografia>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-6">
              <div className="flex w-full max-w-lg items-center">
                <Input
                  tipo="text"
                  valor={termoBusca}
                  onChange={(e) => setTermoBuscado(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setTermoDebounced(termoBusca.trim());
                      setPaginaBusca(1);
                    }
                  }}
                  placeholder="Pesquisar editais..."
                  tamanho="pesquisa"
                  containerClassName="flex-1"
                  className="rounded-r-none !border-r-0 !py-2 !text-sm"
                />
                <Botao
                  variante="azul-escuro"
                  className="rounded-l-none px-3 py-[0.44rem] !w-10 flex items-center justify-center h-[40px] -ml-px cursor-pointer"
                  onClick={() => {
                    setTermoDebounced(termoBusca.trim());
                    setPaginaBusca(1);
                  }}
                  aria-label="Pesquisar"
                >
                  <Search className="w-4 h-4" />
                </Botao>
              </div>

              <div className="relative w-full sm:w-2/3 sm:max-w-xs rounded-md shadow-sm overflow-hidden">
                <select
                  aria-label="Filtrar por área"
                  className="w-full h-[40px] appearance-none bg-white border-none py-2 pl-4 pr-12 text-gray-700 focus:ring-0 cursor-pointer"
                  value={categoriaSelecionada}
                  onChange={(e) => {
                    setCategoriaSelecionada(e.target.value);
                    setPaginaBusca(1);
                    setAcumuladosBusca([]);
                  }}
                >
                  <option value="">Escolha uma área...</option>
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <div className="absolute right-0 top-0 h-full w-[22%] pointer-events-none">
                  <Botao
                    variante="azul-escuro"
                    className="h-full w-full !rounded-none flex items-center justify-center"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </Botao>
                </div>
              </div>
            </div>

            {statusMensagem && (
              <Tipografia tipo="texto" className="text-gray-700 mt-4">
                {statusMensagem}
              </Tipografia>
            )}
          </div>

          <div className="hidden md:block absolute top-0 right-0 bottom-0 left-auto w-full max-w-[700px] z-0 overflow-hidden">
            <div className="relative h-full w-full">
              <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#f0f7fd] via-[#f0f7fde6] to-transparent z-10 pointer-events-none" />
              <img
                src={Logo}
                alt="imagem ilustrativa"
                className="h-[384px] w-full object-cover object-left"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {emModoFiltro ? (
          <section className="mt-8">
            <Tipografia tipo="subtitulo" className="mb-6 capitalize font-bold">
              {tipoRecebido === 'validados' && !termoDebounced && !categoriaSelecionada && 'Editais validados'}
              {tipoRecebido === 'destaque' && !termoDebounced && !categoriaSelecionada && 'Editais em destaque'}
              {tipoRecebido === 'nao-validados' && !termoDebounced && !categoriaSelecionada && 'Editais esperando validação'}
              {(termoDebounced || categoriaSelecionada || !tipoRecebido) && 'Editais encontrados'}
            </Tipografia>

            {loadingBusca && paginaBusca === 1 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mt-10 justify-items-center">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <SkeletonCard key={idx} />
                ))}
              </div>
            ) : acumuladosBusca.length === 0 ? (
              <p className="text-center text-gray-700 py-12">
                Nenhum edital encontrado para os filtros atuais.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mt-10 justify-items-center">
                {acumuladosBusca.map((edital) => (
                  <Card key={edital._id} {...edital} />
                ))}
              </div>
            )}

            {temMaisPaginas && (
              <div className="flex justify-center mt-16 mb-0">
                <Botao
                  className="cursor-pointer"
                  variante="azul-escuro"
                  disabled={loadingBusca}
                  onClick={() => setPaginaBusca((prev) => prev + 1)}
                >
                  {loadingBusca ? 'Carregando...' : 'Carregar mais'}
                </Botao>
              </div>
            )}
          </section>
        ) : (
          <>
            <div className="mb-10 w-full">
              <Carrossel titulo="Editais em Destaque" cards={cardsDestaque} tipo="destaque" loading={loadingDestaque} />
            </div>
            <div className="mb-10 w-full">
              <Carrossel titulo="Editais Validados" cards={cardsValidados} tipo="validados" loading={loadingValidados} />
            </div>
            <div className="mb-0 w-full">
              <Carrossel
                titulo="Editais esperando validação"
                cards={cardsNaoValidados}
                tipo="nao-validados"
                loading={loadingNaoValidados}
              />
            </div>
          </>
        )}
      </main>

      <section className="bg-[#f0f7fd] mt-24">
        <Footer />
      </section>
    </section>
  );
}
