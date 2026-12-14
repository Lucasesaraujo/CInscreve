import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Input from '../components/Input';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import AlertaSucesso from '../components/AlertaSucesso';
import AlertaErro from '../components/AlertaErro';
import { criarEdital } from '../services/apiEditais';
import { CATEGORIAS } from '../services/apiConfig';

const SugerirEdital = () => {
  const [nomeEdital, setNomeEdital] = useState('');
  const [instituicao, setInstituicao] = useState('');
  const [link, setLink] = useState('');
  const [categoria, setCategoria] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [descricao, setDescricao] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alertaSucesso, setAlertaSucesso] = useState(false);
  const [alertaErro, setAlertaErro] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlertaErro('');

    if (!dataInicio || !dataFim) {
      setAlertaErro('Informe as datas de início e encerramento das inscrições.');
      return;
    }

    const dataHoraInicio = new Date(`${dataInicio}T00:00:00`);
    const dataHoraFim = new Date(`${dataFim}T23:59:59`);

    if (Number.isNaN(dataHoraInicio.getTime()) || Number.isNaN(dataHoraFim.getTime())) {
      setAlertaErro('Datas inválidas.');
      return;
    }

    if (dataHoraFim < dataHoraInicio) {
      setAlertaErro('A data de encerramento deve ser posterior à data de início.');
      return;
    }

    setSubmitting(true);

    const payloadParaAPI = {
      nome: nomeEdital,
      organizacao: instituicao,
      periodoInscricao: {
        inicio: dataHoraInicio,
        fim: dataHoraFim,
      },
      descricao,
      link,
      categoria,
      imagem: [],
      anexos: [],
    };

    try {
      await criarEdital(payloadParaAPI);
      setAlertaSucesso(true);

      setNomeEdital('');
      setInstituicao('');
      setLink('');
      setCategoria('');
      setDataInicio('');
      setDataFim('');
      setDescricao('');
    } catch (erro) {
      console.error('Erro ao sugerir edital:', erro);
      if (erro.status === 401) {
        navigate('/login');
        return;
      }
      setAlertaErro(erro.message || 'Erro ao sugerir edital. Verifique os dados e tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {alertaErro && (
        <AlertaErro
          mensagem={alertaErro}
          onClose={() => setAlertaErro('')}
        />
      )}

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-20">
        <Tipografia tipo="titulo" className="mb-4 text-zinc-800">
          Sugerir edital
        </Tipografia>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold mb-6 text-zinc-700">Informações</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <Input
                titulo="Nome do edital"
                placeholder="Escreva aqui..."
                valor={nomeEdital}
                onChange={(e) => setNomeEdital(e.target.value)}
                tamanho="grande"
                required
              />
              <Input
                titulo="Instituição responsável"
                placeholder="Escreva aqui..."
                valor={instituicao}
                onChange={(e) => setInstituicao(e.target.value)}
                tamanho="grande"
                required
              />
              <Input
                titulo="Link do edital"
                placeholder="https://..."
                tipo="url"
                valor={link}
                onChange={(e) => setLink(e.target.value)}
                tamanho="grande"
              />
              <div>
                <label
                  htmlFor="categoria-do-edital"
                  className="text-sm font-semibold text-zinc-700"
                >
                  Categoria do Edital
                </label>
                <select
                  id="categoria-do-edital"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  required
                  className="w-full mt-1 px-3 py-2 border border-gray-500 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#108cf0] focus:border-transparent text-sm"
                  style={{ color: categoria === '' ? '#9ca3af' : 'black', height: '42px' }}
                >
                  <option value="" disabled style={{ color: '#9ca3af' }}>
                    Selecione uma categoria...
                  </option>
                  {CATEGORIAS.map((categoriaOption) => (
                    <option
                      key={categoriaOption}
                      value={categoriaOption}
                      style={{ color: 'black' }}
                    >
                      {categoriaOption}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                titulo="Data de início das inscrições"
                tipo="date"
                valor={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                tamanho="grande"
                required
              />
              <Input
                titulo="Data de encerramento das inscrições"
                tipo="date"
                valor={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                tamanho="grande"
                required
              />
              <div className="md:col-span-2">
                <label htmlFor="descricao-edital" className="text-sm font-semibold text-zinc-700">
                  Descrição do edital
                </label>
                <textarea
                  id="descricao-edital"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Escreva aqui..."
                  maxLength="500"
                  className="w-full mt-1 px-4 py-2 border border-gray-500 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#108cf0] focus:border-transparent text-sm min-h-[120px]"
                  required
                />
                <p className="text-right text-xs text-gray-500 mt-1">
                  {descricao.length}/500
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <Botao
              variante="outline"
              type="button"
              onClick={() => navigate(-1)}
              className="cursor-pointer"
            >
              Cancelar
            </Botao>
            <button
              type="submit"
              className="rounded-md px-6 py-3 transition flex items-center justify-center gap-2 text-sm font-medium bg-gray-800 text-white hover:bg-gray-700 w-40 disabled:bg-gray-400 cursor-pointer"
              disabled={submitting}
            >
              {submitting ? 'Enviando...' : 'Sugerir'}
            </button>
          </div>
        </form>
      </main>
      {alertaSucesso && (
        <AlertaSucesso
          mensagem="Edital sugerido com sucesso!"
          onClose={() => {
            setAlertaSucesso(false);
            navigate('/meu-perfil');
          }}
        />
      )}
      <Footer />
    </div>
  );
};

export default SugerirEdital;
