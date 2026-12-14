import React from 'react';
import { useQuery } from '@tanstack/react-query';
import Footer from '../components/Footer';
import Carrossel from '../components/Carrossel';
import Tipografia from '../components/Tipografia';
import Botao from '../components/Botao';
import { useNavigate } from 'react-router-dom';
import { getUserAlertas, getUserFavoritos, getUserSugeridos } from '../services/apiUser';
import { resolveAssetUrl } from '../services/apiConfig';
import type { CardProps, Edital } from '../types/models';

function mapearCard(edital: Edital): CardProps {
  return {
    variante: 'simples',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    imagem: resolveAssetUrl(edital.imagem?.[0]),
    area: edital.categoria || 'Outros',
    _id: edital._id || 'Erro',
  };
}

const Usuario = () => {
  const navigate = useNavigate();

  const { data: favData, isLoading: loadingFav, isError: errFav } = useQuery({
    queryKey: ['userFavoritos'],
    queryFn: getUserFavoritos,
  });

  const { data: sugData, isLoading: loadingSug, isError: errSug } = useQuery({
    queryKey: ['userSugeridos'],
    queryFn: getUserSugeridos,
  });

  const { data: alertasData } = useQuery({
    queryKey: ['userAlertas'],
    queryFn: getUserAlertas,
  });

  const favoritos = favData?.favoritos || [];
  const sugeridos = sugData?.sugeridos || [];
  const alertas = alertasData?.alertas || [];

  return (
    <div className="flex flex-col min-h-screen bg-[#C7E5FD] pt-16">
      {alertas.length > 0 && (
        <section className="max-w-6xl w-full mx-auto px-6 pt-8">
          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-md shadow-sm">
            <h2 className="text-sm font-bold text-amber-900 mb-2">
              Editais acompanhados encerrando nos próximos 7 dias
            </h2>
            <ul className="space-y-1 text-sm text-amber-800">
              {alertas.map((a) => (
                <li key={a._id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/editais/${a._id}`)}
                    className="underline hover:text-amber-950 cursor-pointer text-left"
                  >
                    {a.nome} — encerra em {new Date(a.periodoInscricao.fim).toLocaleDateString()}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="relative py-16">
        <div className="w-full px-6 md:px-20 lg:px-32">
          <Tipografia tipo="titulo" className="mb-2 text-3xl sm:text-4xl text-black text-center">
            Editais favoritados por você
          </Tipografia>
          <Tipografia tipo="subtitulo" as="p" className="text-gray-500 text-center text-lg sm:text-2xl">
            Seus favoritos ficam todos aqui.
          </Tipografia>
        </div>

        {errFav ? (
          <p className="text-center mt-8 text-red-600">Erro ao carregar favoritos.</p>
        ) : !loadingFav && favoritos.length === 0 ? (
          <p className="text-center mt-8 text-gray-600">Nenhum edital favoritado.</p>
        ) : (
          <div className="px-4 sm:px-12 lg:px-28 mt-8">
            <Carrossel titulo="" cards={favoritos.map(mapearCard)} loading={loadingFav} />
          </div>
        )}
      </section>

      <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-blue-400 to-transparent my-4" />

      <section className="relative py-12 flex-1">
        <div className="w-full px-6 md:px-20 lg:px-32">
          <Tipografia tipo="titulo" as="h2" className="mb-2 text-3xl sm:text-4xl text-black text-center">
            Editais sugeridos por você
          </Tipografia>
          <Tipografia tipo="subtitulo" as="p" className="text-gray-500 text-center text-lg sm:text-2xl">
            Seus sugeridos ficam todos aqui.
          </Tipografia>
        </div>

        {errSug ? (
          <p className="text-center mt-8 text-red-600">Erro ao carregar sugeridos.</p>
        ) : !loadingSug && sugeridos.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-8 px-4">
            <p className="text-lg font-semibold mb-2">Nenhuma sugestão por aqui... ainda.</p>
            <p className="text-gray-600 mb-4">Compartilhe editais que podem fazer a diferença!</p>
            <Botao
              variante="azul-escuro"
              className="px-4 py-2 rounded-md cursor-pointer"
              onClick={() => navigate('/sugerir')}
            >
              Sugerir edital
            </Botao>
          </div>
        ) : (
          <div className="px-4 sm:px-12 lg:px-28 mt-8">
            <Carrossel titulo="" cards={sugeridos.map(mapearCard)} loading={loadingSug} />
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default Usuario;
