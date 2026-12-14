import React, { useState, useEffect } from 'react';
import Footer from '../components/Footer';
import Carrossel from '../components/Carrossel';
import Tipografia from '../components/Tipografia';
import Botao from '../components/Botao';
import { useNavigate } from 'react-router-dom';
import { getUserFavoritos, getUserSugeridos } from '../services/apiUser';
import { resolveAssetUrl } from '../services/apiConfig';

const Usuario = () => {
  const [favoritos, setFavoritos] = useState([]);
  const [sugeridos, setSugeridos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function carregarEditais() {
      setLoading(true);
      try {
        const [favData, sugData] = await Promise.all([
          getUserFavoritos(),
          getUserSugeridos(),
        ]);
        setFavoritos(favData?.favoritos || []);
        setSugeridos(sugData?.sugeridos || []);
        setError(null);
      } catch {
        setError('Erro ao carregar editais.');
      } finally {
        setLoading(false);
      }
    }

    carregarEditais();
  }, []);

  const mapearCard = (edital) => ({
    key: edital._id,
    variante: 'simples',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    imagem: resolveAssetUrl(edital.imagem?.[0]),
    area: edital.categoria || 'Outros',
    _id: edital._id || 'Erro',
  });

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative bg-cover bg-center bg-no-repeat py-24 h-[65vh] bg-[#C7E5FD]">
        <div className="w-full px-6 md:px-20 lg:px-32">
          <Tipografia tipo="titulo" className="mb-2 text-4xl text-black text-center">
            Editais favoritados por você
          </Tipografia>
          <Tipografia tipo="subtitulo" className="text-gray-500 text-center">
            Seus favoritos ficam todos aqui.
          </Tipografia>
        </div>

        {loading ? (
          <p className="text-center mt-8 text-gray-600">Carregando editais...</p>
        ) : error ? (
          <p className="text-center mt-8 text-red-600">{error}</p>
        ) : favoritos.length === 0 ? (
          <p className="text-center mt-8 text-gray-600">Nenhum edital favoritado.</p>
        ) : (
          <div className="px-28 mt-8">
            <Carrossel
              titulo=""
              cards={favoritos.map(mapearCard)}
            />
          </div>
        )}
      </section>

      <section className="bg-[#C7E5FD]">
        <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-blue-400 to-transparent my-12" />
      </section>

      <section className="relative bg-cover bg-center bg-no-repeat py-0 h-[60vh] bg-[#C7E5FD]">
        <div className="w-full px-6 md:px-20 lg:px-32">
          <Tipografia tipo="titulo" className="mb-2 text-4xl text-black text-center h-16">
            Editais sugeridos por você
          </Tipografia>
          <Tipografia tipo="subtitulo" className="text-gray-500 text-center">
            Seus sugeridos ficam todos aqui.
          </Tipografia>
        </div>

        {loading ? (
          <p className="text-center mt-8 text-gray-600">Carregando editais...</p>
        ) : error ? (
          <p className="text-center mt-8 text-red-600">{error}</p>
        ) : sugeridos.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-8">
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
          <div className="px-28 mt-8">
            <Carrossel
              titulo=""
              cards={sugeridos.map(mapearCard)}
            />
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default Usuario;
