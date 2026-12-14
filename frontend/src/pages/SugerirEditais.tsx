import React, { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarRange, CheckCircle2, FileText, Info, Send, ShieldCheck } from 'lucide-react';
import Footer from '../components/Footer';
import Input from '../components/Input';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import { ApiError, criarEdital } from '../services/apiEditais';
import { CATEGORIAS } from '../services/apiConfig';
import { useToast } from '../contexts/ToastContext';

const SugerirEdital = () => {
  const [nomeEdital, setNomeEdital] = useState('');
  const [instituicao, setInstituicao] = useState('');
  const [link, setLink] = useState('');
  const [categoria, setCategoria] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erros, setErros] = useState<{ datas?: string; categoria?: string }>({});

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mostrarErro, mostrarSucesso } = useToast();

  const mutation = useMutation({
    mutationFn: criarEdital,
    onSuccess: (editalCriado) => {
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
      void queryClient.invalidateQueries({ queryKey: ['userSugeridos'] });
      mostrarSucesso('Edital sugerido com sucesso! A comunidade já pode validá-lo.');
      if (editalCriado?._id) {
        navigate(`/editais/${editalCriado._id}`);
      } else {
        navigate('/meu-perfil');
      }
    },
    onError: (erro: unknown) => {
      if (erro instanceof ApiError && erro.status === 401) {
        mostrarErro('Sua sessão expirou. Faça login novamente.');
        navigate('/login');
        return;
      }
      const message = erro instanceof Error ? erro.message : 'Erro ao sugerir edital.';
      mostrarErro(message);
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const novosErros: { datas?: string; categoria?: string } = {};

    if (!categoria) {
      novosErros.categoria = 'Selecione uma categoria para o edital.';
    }

    if (!dataInicio || !dataFim) {
      novosErros.datas = 'Informe as datas de início e encerramento das inscrições.';
    } else {
      const dataHoraInicio = new Date(`${dataInicio}T00:00:00`);
      const dataHoraFim = new Date(`${dataFim}T23:59:59`);

      if (Number.isNaN(dataHoraInicio.getTime()) || Number.isNaN(dataHoraFim.getTime())) {
        novosErros.datas = 'Datas inválidas.';
      } else if (dataHoraFim < dataHoraInicio) {
        novosErros.datas = 'A data de encerramento deve ser posterior à data de início.';
      }
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      mostrarErro(novosErros.datas || novosErros.categoria || 'Verifique os campos destacados.');
      return;
    }

    setErros({});

    mutation.mutate({
      nome: nomeEdital.trim(),
      organizacao: instituicao.trim(),
      periodoInscricao: {
        inicio: new Date(`${dataInicio}T00:00:00`),
        fim: new Date(`${dataFim}T23:59:59`),
      },
      descricao: descricao.trim(),
      link: link.trim() || undefined,
      categoria,
      imagem: [],
      anexos: [],
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-surface pt-16">
      <div className="bg-surface-card border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink-secondary hover:text-brand-700 cursor-pointer mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <Tipografia tipo="titulo" as="h1" className="text-ink">
            Sugerir novo edital
          </Tipografia>
          <p className="text-base text-ink-secondary mt-2 max-w-2xl">
            Compartilhe uma chamada pública, financiamento ou prêmio para ajudar outras organizações sociais a encontrarem apoio.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
            <section className="bg-surface-card p-6 sm:p-8 rounded-2xl shadow-xs border border-border-subtle space-y-6">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold font-display text-ink">1. Identificação do edital</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <Input
                  titulo="Nome do edital"
                  placeholder="Ex.: Edital Cultura Viva 2026"
                  valor={nomeEdital}
                  onChange={(e) => setNomeEdital(e.target.value)}
                  tamanho="grande"
                  containerClassName="md:col-span-12"
                  maxLength={200}
                  required
                />

                <Input
                  titulo="Instituição responsável"
                  placeholder="Ex.: Fundação Banco do Brasil"
                  valor={instituicao}
                  onChange={(e) => setInstituicao(e.target.value)}
                  tamanho="grande"
                  containerClassName="md:col-span-6"
                  maxLength={200}
                  required
                />

                <Input
                  titulo="Link oficial do edital"
                  placeholder="https://..."
                  tipo="url"
                  valor={link}
                  onChange={(e) => setLink(e.target.value)}
                  tamanho="grande"
                  containerClassName="md:col-span-6"
                />
              </div>
            </section>

            <section className="bg-surface-card p-6 sm:p-8 rounded-2xl shadow-xs border border-border-subtle space-y-6">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
                  <CalendarRange className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold font-display text-ink">2. Categoria e cronograma</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <label htmlFor="categoria-do-edital" className="text-sm font-semibold text-ink">
                    Categoria do Edital
                  </label>
                  <select
                    id="categoria-do-edital"
                    value={categoria}
                    onChange={(e) => {
                      setCategoria(e.target.value);
                      setErros((prev) => ({ ...prev, categoria: undefined }));
                    }}
                    required
                    className={`w-full px-4 py-3 bg-white text-ink border rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-brand-700 focus:border-brand-700 text-sm transition ${
                      erros.categoria ? 'border-danger' : 'border-slate-300'
                    }`}
                  >
                    <option value="" disabled>
                      Selecione uma categoria...
                    </option>
                    {CATEGORIAS.map((categoriaOption) => (
                      <option key={categoriaOption} value={categoriaOption}>
                        {categoriaOption}
                      </option>
                    ))}
                  </select>
                  {erros.categoria && (
                    <p role="alert" className="text-xs font-medium text-danger">
                      {erros.categoria}
                    </p>
                  )}
                </div>

                <Input
                  titulo="Início das inscrições"
                  tipo="date"
                  valor={dataInicio}
                  onChange={(e) => {
                    setDataInicio(e.target.value);
                    setErros((prev) => ({ ...prev, datas: undefined }));
                  }}
                  tamanho="grande"
                  containerClassName="md:col-span-4"
                  erro={erros.datas ? ' ' : undefined}
                  required
                />

                <Input
                  titulo="Encerramento das inscrições"
                  tipo="date"
                  valor={dataFim}
                  onChange={(e) => {
                    setDataFim(e.target.value);
                    setErros((prev) => ({ ...prev, datas: undefined }));
                  }}
                  tamanho="grande"
                  containerClassName="md:col-span-4"
                  erro={erros.datas}
                  required
                />
              </div>
            </section>

            <section className="bg-surface-card p-6 sm:p-8 rounded-2xl shadow-xs border border-border-subtle space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
                  <Info className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold font-display text-ink">3. Descrição e público-alvo</h2>
              </div>

              <div>
                <label htmlFor="descricao-edital" className="text-sm font-semibold text-ink block mb-1.5">
                  Resumo da oportunidade
                </label>
                <textarea
                  id="descricao-edital"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Descreva objetivos, valor de apoio, critérios de elegibilidade e documentos principais..."
                  maxLength={2000}
                  className="w-full px-4 py-3 bg-white text-ink placeholder:text-slate-400 border border-slate-300 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-brand-700 focus:border-brand-700 text-sm min-h-[150px]"
                  required
                />
                <div className="flex items-center justify-between text-xs text-ink-muted mt-1.5">
                  <span>Informações claras ajudam outras ONGs a validar o edital mais rápido.</span>
                  <span>{descricao.length}/2000</span>
                </div>
              </div>
            </section>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Botao
                variante="outline"
                type="button"
                onClick={() => navigate(-1)}
              >
                Cancelar
              </Botao>
              <Botao
                variante="azul-escuro"
                type="submit"
                loading={mutation.isPending}
              >
                {!mutation.isPending && <Send className="w-4 h-4" />}
                {mutation.isPending ? 'Enviando...' : 'Sugerir edital'}
              </Botao>
            </div>
          </form>

          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-brand-900 text-white rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-blue-200 shrink-0" />
                <h3 className="font-bold font-display text-lg">Como funciona a publicação</h3>
              </div>
              <p className="text-sm text-blue-100 leading-relaxed">
                Seu edital entra imediatamente no catálogo com o selo <strong className="text-white">Em validação</strong> até receber confirmações da comunidade.
              </p>
              <ul className="space-y-3 text-sm text-blue-100 pt-2 border-t border-white/15">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>Inclua o link oficial sempre que possível para agilizar a checagem.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>Confira as datas exatas de abertura e encerramento das inscrições.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>Você poderá editar ou remover o edital a qualquer momento na página dele.</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SugerirEdital;
