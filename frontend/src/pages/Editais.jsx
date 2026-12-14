import React, { useState, useEffect } from 'react';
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
import { Search, ChevronDown } from 'lucide-react';
import Logo from '../assets/editais.webp';

const formatarEditalParaCard = (edital) => ({
  variante: 'simples',
  titulo: edital.nome,
  instituicao: edital.organizacao,
  descricao: edital.descricao,
  imagem: resolveAssetUrl(edital.imagem?.[0], 'https://via.placeholder.com/400x300'),
  area: edital.categoria || 'Outros',
  _id: edital._id || 'Erro',
});

export default function Edital() {
  const location = useLocation();
  const tipoRecebido = location.state?.tipo || '';

  const [termoBusca, setTermoBuscado] = useState('');
  const [categoriaSelecionada, setcategoriaSelecionada] = useState('');
  const [editaisFiltradosEBuscados, setEditaisFiltradosEBuscados] = useState([]);
  const [displayStatusMessage, setDisplayStatusMessage] = useState('');
  const [cardsValidados, setCardsValidados] = useState([]);
  const [cardsDestaque, setCardsDestaque] = useState([]);
  const [cardsNaoValidados, setCardsNaoValidados] = useState([]);
  const [quantidadeRenderizada, setQuantidadeRenderizada] = useState(9);
  const [buscaDisparada, setBuscaDisparada] = useState(false);

  const buscarEditaisPorUrl = async () => {
    try {
      setQuantidadeRenderizada(9);
      setBuscaDisparada(true);

      const filtros = {};
      if (termoBusca) filtros.nome = termoBusca;
      if (categoriaSelecionada) filtros.area = categoriaSelecionada;

      const data = await buscarEditais(filtros, { limit: 100 });
      const formatados = data.editais.map(formatarEditalParaCard);
      setEditaisFiltradosEBuscados(formatados);

      const mensagem =
        formatados.length === 0
          ? 'Nenhum edital encontrado com os critérios selecionados.'
          : `Resultados para: ${termoBusca || 'sem termo'} + área: ${categoriaSelecionada || 'todas'}`;
      setDisplayStatusMessage(mensagem);
    } catch (erro) {
      console.error('Erro ao buscar editais:', erro);
      setEditaisFiltradosEBuscados([]);
      setDisplayStatusMessage('Erro ao buscar editais.');
      setBuscaDisparada(true);
    }
  };

  useEffect(() => {
    getEditaisValidados().then(({ editais }) =>
      setCardsValidados(editais.map(formatarEditalParaCard))
    );

    getEditaisDestaque().then(({ editais }) =>
      setCardsDestaque(editais.map(formatarEditalParaCard))
    );

    getEditaisNaoValidados().then(({ editais }) =>
      setCardsNaoValidados(editais.map(formatarEditalParaCard))
    );
  }, []);

  useEffect(() => {
    if (!tipoRecebido) return;

    const buscarPorTipo = async () => {
      let resposta;
      if (tipoRecebido === 'validados') resposta = await getEditaisValidados(100);
      else if (tipoRecebido === 'destaque') resposta = await getEditaisDestaque(24);
      else if (tipoRecebido === 'nao-validados') resposta = await getEditaisNaoValidados(100);
      else return;

      const formatados = resposta.editais.map(formatarEditalParaCard);
      setEditaisFiltradosEBuscados(formatados);
      setBuscaDisparada(true);

      let mensagem = 'Filtrados';
      if (tipoRecebido === 'validados') mensagem = 'Editais do tipo: Validados';
      else if (tipoRecebido === 'destaque') mensagem = 'Editais do tipo: Em destaque';
      else if (tipoRecebido === 'nao-validados') mensagem = 'Editais do tipo: Não validados';

      setDisplayStatusMessage(mensagem);
      setQuantidadeRenderizada(9);
    };

    buscarPorTipo();
  }, [tipoRecebido]);

  useEffect(() => {
    if (!categoriaSelecionada && !termoBusca) {
      if (!tipoRecebido) {
        setEditaisFiltradosEBuscados([]);
        setDisplayStatusMessage('');
        setBuscaDisparada(false);
      }
      return;
    }

    const unicosMap = new Map();
    [...cardsValidados, ...cardsDestaque, ...cardsNaoValidados].forEach((item) => {
      if (item._id) unicosMap.set(item._id, item);
    });
    let resultado = Array.from(unicosMap.values());
    let mensagem = '';

    if (categoriaSelecionada) {
      resultado = resultado.filter(
        (edital) => edital.area?.toLowerCase() === categoriaSelecionada.toLowerCase()
      );
      mensagem = `Editais filtrados por área: "${categoriaSelecionada}"`;
    }

    if (termoBusca) {
      const termoLower = termoBusca.toLowerCase();
      resultado = resultado.filter(
        (edital) =>
          edital.titulo?.toLowerCase().includes(termoLower) ||
          edital.instituicao?.toLowerCase().includes(termoLower) ||
          edital.descricao?.toLowerCase().includes(termoLower)
      );
      mensagem += mensagem
        ? ` + busca por: "${termoBusca}"`
        : `Resultados da pesquisa por: "${termoBusca}"`;
    }

    setEditaisFiltradosEBuscados(resultado);
    setDisplayStatusMessage(mensagem);
    setQuantidadeRenderizada(9);
  }, [termoBusca, categoriaSelecionada, cardsValidados, cardsDestaque, cardsNaoValidados, tipoRecebido]);

  return (
    <section className="relative text-zinc-800 w-full min-h-screen bg-[#C7E5FD]">
      <section className="w-full bg-[#f0f7fd] py-24 relative">
        <div className="flex flex-col md:flex-row items-center gap-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="md:w-1/2">
            <Tipografia tipo="titulo" className="mb-6 text-gray-800 text-5xl">
              Oportunidades diversas em um só lugar
            </Tipografia>

            <div className="flex items-center gap-2 mt-6">
              <div className="flex w-full max-w-lg items-center">
                <Input
                  tipo="text"
                  valor={termoBusca}
                  onChange={(e) => setTermoBuscado(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') buscarEditaisPorUrl();
                  }}
                  placeholder="Pesquisar editais..."
                  tamanho="pesquisa"
                  className="rounded-r-none !border-r-0 !py-2 !text-sm !w-70"
                />
                <Botao
                  variante="azul-escuro"
                  className="rounded-l-none px-3 py-[0.44rem] !w-10 flex items-center justify-center h-[40px] -ml-px cursor-pointer"
                  onClick={buscarEditaisPorUrl}
                  aria-label="Pesquisar"
                >
                  <Search className="w-4 h-4" />
                </Botao>
              </div>

              <div className="relative w-2/3 max-w-xs ml-4 rounded-md shadow-sm overflow-hidden">
                <select
                  className="w-full h-full appearance-none bg-white border-none py-2 pl-4 pr-12 text-gray-700 focus:ring-0 cursor-pointer"
                  value={categoriaSelecionada}
                  onChange={(e) => {
                    setcategoriaSelecionada(e.target.value);
                    setBuscaDisparada(false);
                  }}
                >
                  <option value="">Escolha uma área...</option>
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <div className="absolute right-0 top-0 h-full w-[27%] pointer-events-none">
                  <Botao
                    variante="azul-escuro"
                    className="h-full w-full !rounded-none flex items-center justify-center"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </Botao>
                </div>
              </div>
            </div>

            {displayStatusMessage && buscaDisparada && (
              <Tipografia tipo="texto" className="text-gray-700 mt-4">
                {displayStatusMessage}
              </Tipografia>
            )}
          </div>

          <div className="absolute top-0 right-0 bottom-0 left-auto w-full max-w-[700px] z-0 overflow-hidden">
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
        {(categoriaSelecionada !== '' || buscaDisparada) && editaisFiltradosEBuscados.length > 0 ? (
          <section className="mt-8">
            <Tipografia tipo="subtitulo" className="mb-6 capitalize font-bold">
              {tipoRecebido === 'validados' && 'Editais validados'}
              {tipoRecebido === 'destaque' && 'Editais em destaque'}
              {tipoRecebido === 'nao-validados' && 'Editais esperando validação'}
              {!tipoRecebido && 'Editais encontrados'}
            </Tipografia>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-16 mt-10 w-full pl-16">
              {editaisFiltradosEBuscados.slice(0, quantidadeRenderizada).map((edital) => (
                <Card key={edital._id} {...edital} />
              ))}
            </div>

            {editaisFiltradosEBuscados.length > quantidadeRenderizada && (
              <div className="flex justify-center mt-16 mb-0">
                <Botao
                  className="cursor-pointer"
                  variante="azul-escuro"
                  onClick={() => setQuantidadeRenderizada((prev) => prev + 9)}
                >
                  Carregar mais
                </Botao>
              </div>
            )}
          </section>
        ) : (
          <>
            <div className="mb-10 w-full">
              <Carrossel titulo="Editais em Destaque" cards={cardsDestaque} tipo="destaque" />
            </div>
            <div className="mb-10 w-full">
              <Carrossel titulo="Editais Validados" cards={cardsValidados} tipo="validados" />
            </div>
            <div className="mb-0 w-full">
              <Carrossel titulo="Editais esperando validação" cards={cardsNaoValidados} tipo="nao-validados" />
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
