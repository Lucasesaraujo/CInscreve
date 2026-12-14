import React, { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { useToast } from '../contexts/ToastContext';
import type { CardProps } from '../types/models';

export default function Home() {
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  const { isAutenticado } = useAuth();
  const { isFavorito, toggleFavorito } = useEdital();
  const { mostrarErro } = useToast();

  const { data, isLoading } = useQuery({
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
      await toggleFavorito(editalId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao favoritar edital.';
      mostrarErro(message);
    }
  };

  const cards: CardProps[] = (data?.editais || []).map((edital) => ({
    variante: 'detalhado',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    area: edital.categoria || 'Outros',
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
      }, 2000);
      return;
    }
    navigate('/sugerir');
  };

  return (
    <section className="text-zinc-800 bg-[#C7E5FD] pt-16">
      <section className="flex flex-col md:flex-row items-center justify-between py-12 md:py-0 bg-[#f0f7fd] relative overflow-hidden w-full min-h-[480px] md:h-[540px]">
        <div className="w-full md:w-1/2 z-10 px-6 sm:px-12 lg:px-24">
          <Tipografia tipo="titulo" className="mb-6 text-black text-3xl sm:text-4xl lg:text-5xl">
            Sua ponte entre oportunidades e impacto social.
          </Tipografia>
          <Tipografia tipo="subtitulo" as="p" className="mb-10 max-w-md text-gray-500 text-lg sm:text-xl">
            O CInscreve oferece a você um ambiente unificado onde você pode buscar e acompanhar editais de seu interesse.
          </Tipografia>
          <div className="flex flex-wrap gap-4 sm:gap-8">
            <Botao onClick={() => navigate('/editais')} variante="azul-escuro" className="cursor-pointer">
              Ver editais
            </Botao>
            <Botao onClick={handleSugerir} variante="azul-escuro" className="cursor-pointer">
              Sugerir editais
            </Botao>
          </div>
        </div>
        <div className="hidden md:block md:w-1/2 h-full z-10">
          <img src={Logo} alt="imagem de destaque" className="h-full w-full object-cover" />
        </div>
        <div className="hidden md:block absolute top-0 bottom-0 left-1/2 w-24 bg-gradient-to-r from-[#f0f7fd] to-transparent z-20 pointer-events-none" />
      </section>

      <section className="relative bg-cover bg-center bg-no-repeat py-12 sm:py-16">
        <div className="w-full px-6 md:px-20 lg:px-32">
          <Tipografia tipo="titulo" as="h2" className="mb-2 text-3xl sm:text-5xl text-black">
            Juntos, construímos uma base confiável.
          </Tipografia>
          <Tipografia tipo="subtitulo" as="p" className="text-gray-500 text-lg sm:text-2xl">
            Conheça os editais aguardando validação.
          </Tipografia>
        </div>

        <div className="px-4 sm:px-12 lg:px-28 mt-8">
          <Carrossel cards={cards} loading={isLoading} />
        </div>

        <Tipografia tipo="subtitulo" as="p" className="text-center text-gray-500 px-4 text-lg sm:text-2xl">
          Você conhece a realidade. Sua validação faz a diferença.
        </Tipografia>
      </section>

      <section className="bg-[#f0f7fd] py-16 sm:py-20 text-center">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <Tipografia tipo="titulo" as="h2" className="mb-2 text-3xl sm:text-5xl text-black">
            Recursos que simplificam seu dia a dia
          </Tipografia>
          <Tipografia tipo="subtitulo" as="p" className="text-gray-500 text-xl sm:text-3xl mb-2">
            Conheça nossas ferramentas:
          </Tipografia>
          <div className="flex flex-col items-center gap-8 mt-12">
            <div className="flex flex-wrap justify-center gap-8">
              <Funcionalidade icone="lupa" titulo="Busque" descricao="Encontre editais para transformar sua organização." />
              <Funcionalidade icone="inscrever" titulo="Inscreva-se" descricao="Acesse o edital completo e materiais complementares." />
              <Funcionalidade icone="pessoas" titulo="Valide" descricao="Contribua para uma base mais confiável com sua ONG." />
            </div>
            <div className="flex flex-wrap justify-center gap-8">
              <Funcionalidade icone="coracao" titulo="Favorite" descricao="Salve os editais mais relevantes pra acessar depois." />
              <Funcionalidade icone="pasta" titulo="Explore" descricao="Busque editais por área de atuação da sua ONG." />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cover bg-center text-center px-6 sm:px-8 py-16 sm:py-20">
        <div className="max-w-5xl mx-auto text-black">
          <Tipografia tipo="titulo" as="h2" className="mb-2 text-3xl sm:text-5xl text-black">
            Conecte-se às oportunidades certas
          </Tipografia>
          <Tipografia tipo="subtitulo" as="p" className="text-gray-500 text-xl sm:text-3xl mb-2">
            Descubra editais alinhados com sua ONG, salve favoritos <br className="hidden sm:inline" />
            e receba alertas no momento certo.
          </Tipografia>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 mt-10">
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
