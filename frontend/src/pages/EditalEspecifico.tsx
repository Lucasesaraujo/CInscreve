import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Flag,
  Heart,
  Pencil,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import Input from '../components/Input';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  atualizarEdital,
  denunciarEdital,
  getEditalById,
  removerEdital,
  toggleNotificacoesEdital,
  validarEdital,
} from '../services/apiEditais';
import { CATEGORIAS, isSafeHttpUrl, resolveAssetUrl } from '../services/apiConfig';
import { useEdital } from '../contexts/EditalContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

function formatarParaInputDate(valor?: string | Date): string {
  if (!valor) return '';
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

const EditalEspecifico = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isFavorito, toggleFavorito } = useEdital();
  const { isAutenticado, usuario } = useAuth();
  const { mostrarErro, mostrarSucesso } = useToast();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [editando, setEditando] = useState(false);
  const [confirmExcluirAberto, setConfirmExcluirAberto] = useState(false);
  const [confirmDenunciarAberto, setConfirmDenunciarAberto] = useState(false);

  const [editNome, setEditNome] = useState('');
  const [editOrganizacao, setEditOrganizacao] = useState('');
  const [editCategoria, setEditCategoria] = useState('');
  const [editDescricao, setEditDescricao] = useState('');
  const [editLink, setEditLink] = useState('');
  const [editInicio, setEditInicio] = useState('');
  const [editFim, setEditFim] = useState('');
  const [favoritando, setFavoritando] = useState(false);

  const { data: edital, isLoading, error, refetch } = useQuery({
    queryKey: ['edital', id, isAutenticado],
    queryFn: () => getEditalById(id!),
    enabled: Boolean(id),
  });

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const validarMutation = useMutation({
    mutationFn: () => validarEdital(id!),
    onSuccess: () => {
      mostrarSucesso('Edital validado com sucesso!');
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao validar edital.'),
  });

  const denunciarMutation = useMutation({
    mutationFn: () => denunciarEdital(id!),
    onSuccess: (resultado) => {
      setConfirmDenunciarAberto(false);
      if (resultado.emRevisao || resultado.editalDeletado) {
        mostrarSucesso(resultado.mensagem);
        void queryClient.invalidateQueries({ queryKey: ['editais'] });
        navigate('/editais');
        return;
      }
      mostrarSucesso('Denúncia registrada para análise.');
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
    },
    onError: (err: Error) => {
      setConfirmDenunciarAberto(false);
      mostrarErro(err.message || 'Erro ao denunciar edital.');
    },
  });

  const notificarMutation = useMutation({
    mutationFn: () => toggleNotificacoesEdital(id!),
    onSuccess: (res) => {
      mostrarSucesso(res.mensagem);
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
      void queryClient.invalidateQueries({ queryKey: ['userAlertas'] });
      void queryClient.invalidateQueries({ queryKey: ['userNotificacoes'] });
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao atualizar notificação.'),
  });

  const atualizarMutation = useMutation({
    mutationFn: () =>
      atualizarEdital(id!, {
        nome: editNome,
        organizacao: editOrganizacao,
        categoria: editCategoria,
        descricao: editDescricao,
        link: editLink,
        periodoInscricao: {
          inicio: new Date(`${editInicio}T00:00:00`),
          fim: new Date(`${editFim}T23:59:59`),
        },
      }),
    onSuccess: () => {
      setEditando(false);
      mostrarSucesso('Edital atualizado com sucesso!');
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
      void queryClient.invalidateQueries({ queryKey: ['userSugeridos'] });
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao atualizar edital.'),
  });

  const removerMutation = useMutation({
    mutationFn: () => removerEdital(id!),
    onSuccess: () => {
      setConfirmExcluirAberto(false);
      mostrarSucesso('Edital removido com sucesso!');
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
      void queryClient.invalidateQueries({ queryKey: ['userSugeridos'] });
      void queryClient.invalidateQueries({ queryKey: ['userFavoritos'] });
      navigate('/editais');
    },
    onError: (err: Error) => {
      setConfirmExcluirAberto(false);
      mostrarErro(err.message || 'Erro ao remover edital.');
    },
  });

  const redirecionarLogin = () => {
    mostrarErro('Você precisa estar logado para realizar esta ação!');
    redirectTimerRef.current = setTimeout(() => {
      navigate('/login');
    }, 1800);
  };

  const handleToggleFavorito = async () => {
    if (!isAutenticado || !edital) return redirecionarLogin();
    setFavoritando(true);
    try {
      const res = await toggleFavorito(edital._id);
      mostrarSucesso(res.mensagem);
    } catch (err) {
      mostrarErro(err instanceof Error ? err.message : 'Erro ao favoritar edital.');
    } finally {
      setFavoritando(false);
    }
  };

  const handleCompartilhar = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      mostrarSucesso('Link do edital copiado!');
    } catch {
      mostrarErro('Não foi possível copiar o link.');
    }
  };

  const handleInscrever = () => {
    if (!isAutenticado) return redirecionarLogin();
    if (!edital) return;

    if (!(edital.validado || edital.usuarioJaValidou)) {
      mostrarErro('Este edital precisa ser validado antes de você se inscrever.');
      return;
    }

    if (edital.link && isSafeHttpUrl(edital.link)) {
      window.open(edital.link, '_blank', 'noopener,noreferrer');
    } else {
      mostrarErro('Link de inscrição não disponível ou inválido para este edital.');
    }
  };

  const abrirEdicao = () => {
    if (!edital) return;
    setEditNome(edital.nome);
    setEditOrganizacao(edital.organizacao);
    setEditCategoria(edital.categoria);
    setEditDescricao(edital.descricao);
    setEditLink(edital.link || '');
    setEditInicio(formatarParaInputDate(edital.periodoInscricao.inicio));
    setEditFim(formatarParaInputDate(edital.periodoInscricao.fim));
    setEditando(true);
  };

  const handleSalvarEdicao = (e: FormEvent) => {
    e.preventDefault();
    if (!editInicio || !editFim) {
      mostrarErro('Informe as datas de início e encerramento.');
      return;
    }
    if (new Date(`${editFim}T23:59:59`) < new Date(`${editInicio}T00:00:00`)) {
      mostrarErro('A data de encerramento deve ser posterior à data de início.');
      return;
    }
    atualizarMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto animate-pulse space-y-6">
          <div className="h-64 bg-slate-200 rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-72 bg-slate-200 rounded-2xl" />
            <div className="lg:col-span-4 h-72 bg-slate-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-surface pt-20 px-4 text-center">
        <div className="max-w-md rounded-2xl bg-white border border-red-200 p-8 shadow-sm">
          <p className="text-danger font-semibold mb-4">
            {error instanceof Error ? error.message : 'Erro ao carregar o edital.'}
          </p>
          <div className="flex justify-center gap-3">
            <Botao variante="cinza" onClick={() => navigate('/editais')}>
              Voltar aos editais
            </Botao>
            <Botao variante="azul-escuro" onClick={() => void refetch()}>
              Tentar novamente
            </Botao>
          </div>
        </div>
      </div>
    );
  }

  if (!edital) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-surface pt-20 text-ink-muted">
        Edital não encontrado.
      </div>
    );
  }

  const jaValidou = Boolean(edital.usuarioJaValidou);
  const jaDenunciou = Boolean(edital.usuarioJaDenunciou);
  const jaNotificado = Boolean(edital.usuarioJaNotificado);
  const favoritado = isFavorito(edital._id);
  const podeGerenciar = Boolean(edital.ehAutor || usuario?.role === 'admin');
  const podeValidar = !(edital.ehAutor || jaValidou || jaDenunciou);

  const validacoesCount = edital.validacoesCount || 0;
  const progressoValidacao = Math.min(100, Math.round((validacoesCount / 3) * 100));

  const fimDate = new Date(edital.periodoInscricao.fim);
  const diasRestantes = Math.ceil((fimDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const imagemDoEdital = resolveAssetUrl(
    edital.imagem?.[0],
    'https://via.placeholder.com/1152x320?text=Edital+CInscreve'
  );

  const anexosSeguros = (edital.anexos || []).filter((url) => isSafeHttpUrl(url));

  return (
    <div className="flex flex-col min-h-screen bg-surface pt-16">
      {/* Hero Banner */}
      <section className="relative bg-brand-950 text-white">
        <div className="absolute inset-0 overflow-hidden opacity-35">
          <img
            src={imagemDoEdital}
            alt={`Banner do ${edital.nome}`}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/75 to-brand-950/40" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-300">
            <button
              type="button"
              onClick={() => navigate('/editais')}
              className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Editais
            </button>
            <span>/</span>
            <span>{edital.categoria}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="inline-flex items-center rounded-full bg-white/15 backdrop-blur-xs border border-white/25 px-3 py-1 text-xs font-semibold text-white">
              {edital.categoria}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                edital.validado
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {edital.validado ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              {edital.validado ? 'Verificado pela comunidade' : `Aguardando validação (${validacoesCount}/3)`}
            </span>
          </div>

          <Tipografia tipo="display" className="text-white text-2xl sm:text-4xl max-w-4xl">
            {edital.nome}
          </Tipografia>
          <p className="mt-2 text-sm sm:text-base text-slate-200 font-medium flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-300" />
            {edital.organizacao}
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {podeGerenciar && (
          <div className="mb-6 rounded-2xl bg-white border border-border-subtle p-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-2 text-sm font-medium text-ink-secondary">
              <ShieldCheck className="w-4 h-4 text-brand-700" />
              <span>Você tem permissão para gerenciar este edital.</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Botao variante="outline" onClick={abrirEdicao}>
                <Pencil className="w-4 h-4" /> Editar edital
              </Botao>
              <Botao
                variante="vermelho"
                loading={removerMutation.isPending}
                onClick={() => setConfirmExcluirAberto(true)}
              >
                <Trash2 className="w-4 h-4" /> Excluir edital
              </Botao>
            </div>
          </div>
        )}

        {editando && (
          <form
            onSubmit={handleSalvarEdicao}
            className="bg-white border border-brand-200 rounded-2xl p-6 mb-8 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-ink">Editar edital</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input titulo="Nome do edital" valor={editNome} onChange={(e) => setEditNome(e.target.value)} required />
              <Input titulo="Organização" valor={editOrganizacao} onChange={(e) => setEditOrganizacao(e.target.value)} required />
              <div>
                <label htmlFor="edit-categoria" className="text-sm font-semibold text-ink">Categoria</label>
                <select
                  id="edit-categoria"
                  value={editCategoria}
                  onChange={(e) => setEditCategoria(e.target.value)}
                  className="w-full mt-1.5 px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <Input titulo="Link oficial" tipo="url" valor={editLink} onChange={(e) => setEditLink(e.target.value)} />
              <Input
                titulo="Início das inscrições"
                tipo="date"
                valor={editInicio}
                onChange={(e) => setEditInicio(e.target.value)}
                required
              />
              <Input
                titulo="Encerramento das inscrições"
                tipo="date"
                valor={editFim}
                onChange={(e) => setEditFim(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="edit-desc" className="text-sm font-semibold text-ink">Descrição</label>
              <textarea
                id="edit-desc"
                value={editDescricao}
                onChange={(e) => setEditDescricao(e.target.value)}
                maxLength={500}
                className="w-full mt-1.5 px-4 py-2.5 border border-slate-300 rounded-xl text-sm min-h-[120px]"
                required
              />
              <p className="text-right text-xs text-ink-muted mt-1">{editDescricao.length}/500</p>
            </div>

            <div className="flex justify-end gap-3">
              <Botao type="button" variante="cinza" onClick={() => setEditando(false)}>
                Cancelar
              </Botao>
              <Botao type="submit" variante="azul-escuro" loading={atualizarMutation.isPending}>
                Salvar alterações
              </Botao>
            </div>
          </form>
        )}

        {/* Layout Principal em Grid 12 Colunas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Coluna Principal (8 colunas) */}
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-white rounded-2xl border border-border-subtle p-6 sm:p-8 shadow-2xs">
              <Tipografia tipo="subtitulo" className="mb-4 pb-3 border-b border-slate-100">
                Sobre o edital
              </Tipografia>
              <Tipografia tipo="texto" className="whitespace-pre-line text-ink-secondary">
                {edital.descricao}
              </Tipografia>
            </section>

            {/* Card de Validação Comunitária */}
            <section className="bg-white rounded-2xl border border-border-subtle p-6 sm:p-8 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <Tipografia tipo="subtitulo" className="text-lg">
                  Validação Comunitária
                </Tipografia>
                <span className="text-xs font-semibold text-ink-muted">
                  {validacoesCount} de 3 confirmações necessárias
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                <div
                  className={`h-full transition-all duration-300 ${
                    edital.validado ? 'bg-success' : 'bg-brand-700'
                  }`}
                  style={{ width: `${progressoValidacao}%` }}
                />
              </div>

              {edital.ehAutor ? (
                <p className="text-sm text-ink-muted">
                  Você sugeriu este edital; outras organizações da comunidade farão a validação.
                </p>
              ) : !(jaValidou || jaDenunciou) ? (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-sm font-medium text-ink-secondary">
                    As informações deste edital estão corretas e confiáveis?
                  </p>
                  <div className="flex items-center gap-3">
                    <Botao
                      variante="sim"
                      loading={validarMutation.isPending}
                      disabled={!podeValidar}
                      onClick={() => {
                        if (!isAutenticado) return redirecionarLogin();
                        validarMutation.mutate();
                      }}
                    >
                      Sim, confirmar
                    </Botao>
                    <Botao
                      variante="nao"
                      loading={denunciarMutation.isPending}
                      onClick={() => {
                        if (!isAutenticado) return redirecionarLogin();
                        setConfirmDenunciarAberto(true);
                      }}
                    >
                      <Flag className="w-4 h-4" /> Denunciar
                    </Botao>
                  </div>
                </div>
              ) : jaValidou ? (
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-success bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" /> Você validou este edital!
                </p>
              ) : (
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-danger bg-red-50 border border-red-200 px-4 py-2.5 rounded-xl">
                  <Flag className="w-4 h-4" /> Você denunciou este edital para análise.
                </p>
              )}
            </section>

            {/* Card de Anexos */}
            <section className="bg-white rounded-2xl border border-border-subtle p-6 sm:p-8 shadow-2xs">
              <Tipografia tipo="subtitulo" className="text-lg mb-4">
                Documentos e Anexos
              </Tipografia>
              {anexosSeguros.length > 0 ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {anexosSeguros.map((anexoUrl, index) => (
                    <li key={anexoUrl}>
                      <a
                        href={anexoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-brand-700 hover:bg-brand-50/50 transition text-sm font-medium text-brand-800"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <FileText className="w-4 h-4 flex-shrink-0 text-brand-700" />
                          {`Anexo ${index + 1}`}
                        </span>
                        <ExternalLink className="w-4 h-4 text-ink-muted" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-muted">Nenhum anexo disponível para este edital.</p>
              )}
            </section>
          </div>

          {/* Sidebar Sticky (4 colunas) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-5">
            <div className="bg-white rounded-2xl border border-border-subtle p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  <Calendar className="w-4 h-4 text-brand-700" /> Cronograma
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    diasRestantes < 0
                      ? 'bg-slate-100 text-ink-muted'
                      : diasRestantes <= 7
                      ? 'bg-amber-50 text-warning border border-amber-200'
                      : 'bg-brand-50 text-brand-800'
                  }`}
                >
                  {diasRestantes < 0
                    ? 'Inscrições encerradas'
                    : diasRestantes === 0
                    ? 'Encerra hoje'
                    : `Encerra em ${diasRestantes} dia${diasRestantes === 1 ? '' : 's'}`}
                </span>
              </div>

              <div className="rounded-xl bg-surface p-4 border border-slate-100 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Início</span>
                  <span className="font-semibold text-ink">
                    {new Date(edital.periodoInscricao.inicio).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Encerramento</span>
                  <span className="font-semibold text-ink">
                    {fimDate.toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <p className="text-xs text-ink-muted pt-1">Horário de Brasília (BRT)</p>
              </div>

              <Botao
                variante="azul-escuro"
                className="w-full py-3"
                onClick={handleInscrever}
              >
                Inscreva-se <ExternalLink className="w-4 h-4" />
              </Botao>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={favoritando}
                  onClick={() => void handleToggleFavorito()}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    favoritado
                      ? 'bg-red-50 border-red-200 text-danger'
                      : 'bg-white border-slate-200 text-ink-secondary hover:bg-slate-50'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={favoritado ? 'currentColor' : 'none'} />
                  {favoritado ? 'Favorito' : 'Favoritar'}
                </button>

                <button
                  type="button"
                  disabled={notificarMutation.isPending}
                  onClick={() => {
                    if (!isAutenticado) return redirecionarLogin();
                    notificarMutation.mutate();
                  }}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    jaNotificado
                      ? 'bg-brand-50 border-brand-200 text-brand-800'
                      : 'bg-white border-slate-200 text-ink-secondary hover:bg-slate-50'
                  }`}
                >
                  <Bell className="w-4 h-4" fill={jaNotificado ? 'currentColor' : 'none'} />
                  {jaNotificado ? 'Notificando' : 'Notificar-me'}
                </button>

                <button
                  type="button"
                  onClick={() => void handleCompartilhar()}
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-slate-200 bg-white text-ink-secondary hover:bg-slate-50 text-xs font-semibold transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  Compartilhar
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-border-subtle p-5 shadow-2xs">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
                Organização responsável
              </p>
              <p className="font-display text-base font-bold text-ink">{edital.organizacao}</p>
            </div>
          </aside>
        </div>
      </main>

      <ConfirmDialog
        aberto={confirmExcluirAberto}
        titulo="Excluir este edital?"
        descricao="Esta ação removerá permanentemente o edital e não poderá ser desfeita."
        confirmarTexto="Sim, excluir"
        variante="danger"
        carregando={removerMutation.isPending}
        onCancelar={() => setConfirmExcluirAberto(false)}
        onConfirmar={() => removerMutation.mutate()}
      />

      <ConfirmDialog
        aberto={confirmDenunciarAberto}
        titulo="Denunciar edital?"
        descricao="Use a denúncia caso este edital contenha informações falsas, golpe ou conteúdo inadequado. Editais denunciados são enviados para revisão da moderação."
        confirmarTexto="Confirmar denúncia"
        variante="danger"
        carregando={denunciarMutation.isPending}
        onCancelar={() => setConfirmDenunciarAberto(false)}
        onConfirmar={() => denunciarMutation.mutate()}
      />

      <Footer />
    </div>
  );
};

export default EditalEspecifico;
