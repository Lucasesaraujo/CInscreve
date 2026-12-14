import React, { useEffect, useRef, useState } from 'react';
import Footer from '../components/Footer';
import Tipografia from '../components/Tipografia';
import Botao from '../components/Botao';
import Carrossel from '../components/Carrossel';
import Funcionalidade from '../components/Funcionalidade';
import Logo from '../assets/editais2.webp';
import { getEditaisNaoValidados } from '../services/apiEditais';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEdital } from '../contexts/EditalContext';
import AlertaErro from '../components/AlertaErro';

export default function Home() {
  const [editaisCarrossel, setEditaisCarrossel] = useState([]);
  const [mostrarErro, setMostrarErro] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');
  const redirectTimerRef = useRef(null);
  const navigate = useNavigate();
  const { isAutenticado } = useAuth();
  const { isFavorito, toggleFavorito } = useEdital();

  useEffect(() => {
    let ativo = true;
    getEditaisNaoValidados().then(({ editais }) => {
      if (!ativo) return;
      setEditaisCarrossel(editais || []);
    });

    return () => {
      ativo = false;
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleToggleFavoritoCard = async (editalId) => {
    try {
      await toggleFavorito(editalId);
    } catch (err) {
      setMensagemErro(err.message || 'Erro ao favoritar edital.');
      setMostrarErro(true);
    }
  };

  const cards = editaisCarrossel.map((edital) => ({
    variante: 'detalhado',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    area: edital.categoria || 'Outros',
    _id: edital._id || 'Erro',
    favoritoInicial: isFavorito(edital._id),
    onToggleFavorito: () => handleToggleFavoritoCard(edital._id),
  }));

  const handleSugerir = () => {
    if (!isAutenticado) {
      setMensagemErro('Você precisa estar logado para sugerir um edital!');
      setMostrarErro(true);

      redirectTimerRef.current = setTimeout(() => {
        navigate('/login');
      }, 2000);

      return;
    }
    navigate('/sugerir');
  };

  return (
    <section className="text-zinc-800 bg-[#C7E5FD]">
      {mostrarErro && (
        <AlertaErro
          mensagem={mensagemErro}
          onClose={() => setMostrarErro(false)}
        />
      )}

      <section className="flex flex-col md:flex-row items-center justify-between py-0 bg-[#f0f7fd] relative overflow-hidden w-full h-[540px]">
        <div className="md:w-1/2 z-10 px-32">
          <Tipografia tipo="titulo" className="mb-8 text-black text-5xl">
            Sua ponte entre oportunidades e impacto social.
          </Tipografia>
          <Tipografia tipo="subtitulo" className="mb-16 max-w-md text-gray-500">
            O CInscreve oferece a você um ambiente unificado onde você pode buscar e acompanhar editais de seu interesse.
          </Tipografia>
          <div className="flex gap-8">
            <Botao onClick={() => navigate('/editais')} variante="azul-escuro" className="cursor-pointer">
              Ver editais
            </Botao>
            <Botao onClick={handleSugerir} variante="azul-escuro" className="cursor-pointer">
              Sugerir editais
            </Botao>
          </div>
        </div>
        <div className="md:w-1/2 h-full z-10">
          <img src={Logo} alt="imagem de destaque" className="h-full w-full object-cover" />
        </div>
        <div className="absolute top-0 bottom-0 left-1/2 w-24 bg-gradient-to-r from-[#f0f7fd] to-transparent z-20 pointer-events-none" />
      </section>

      <section className="relative bg-cover bg-center bg-no-repeat py-16">
        <div className="w-full px-6 md:px-20 lg:px-32">
          <Tipografia tipo="titulo" className="mb-2 text-5xl text-black">
            Juntos, construímos uma base confiável.
          </Tipografia>
          <Tipografia tipo="subtitulo" className="text-gray-500">
            Conheça os editais aguardando validação.
          </Tipografia>
        </div>

        <div className="px-28 mt-8">
          <Carrossel cards={cards} />
        </div>

        <Tipografia tipo="subtitulo" className="text-center text-gray-500">
          Você conhece a realidade. Sua validação faz a diferença.
        </Tipografia>
      </section>

      <section className="bg-[#f0f7fd] py-20 text-center">
        <div className="max-w-6xl mx-auto px-8">
          <Tipografia tipo="titulo" className="mb-2 text-5xl text-black">
            Recursos que simplificam seu dia a dia
          </Tipografia>
          <Tipografia tipo="subtitulo" className="text-gray-500 text-4xl mb-2">
            Conheça nossas ferramentas:
          </Tipografia>
          <div className="flex flex-col items-center gap-8 mt-16">
            <div className="flex justify-center gap-8">
              <Funcionalidade icone="lupa" titulo="Busque" descricao="Encontre editais para transformar sua organização." />
              <Funcionalidade icone="inscrever" titulo="Inscreva-se" descricao="Acesse o edital completo e materiais complementares." />
              <Funcionalidade icone="pessoas" titulo="Valide" descricao="Contribua para uma base mais confiável com sua ONG." />
            </div>
            <div className="flex justify-center gap-8">
              <Funcionalidade icone="coracao" titulo="Favorite" descricao="Salve os editais mais relevantes pra acessar depois." />
              <Funcionalidade icone="pasta" titulo="Explore" descricao="Busque editais por área de atuação da sua ONG." />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cover bg-center text-center px-8 py-20">
        <div className="max-w-5xl mx-auto text-black">
          <Tipografia tipo="titulo" className="mb-2 text-5xl text-black">
            Conecte-se às oportunidades certas
          </Tipografia>
          <Tipografia tipo="subtitulo" className="text-gray-500 text-3xl mb-2">
            Descubra editais alinhados com sua ONG, salve favoritos <br />
            e receba alertas no momento certo.
          </Tipografia>
          <div className="flex justify-center gap-8 mt-12">
            <Botao onClick={() => navigate('/editais')} variante="azul-escuro" className="cursor-pointer">
              Ver editais
            </Botao>
            <Botao onClick={handleSugerir} variante="azul-escuro" className="cursor-pointer">
              Sugerir editais
            </Botao>
          </div>
        </div>
      </section>

      <Footer />
    </section>
  );
}
