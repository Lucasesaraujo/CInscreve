import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FilePlus2,
  Heart,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Carrossel from '../components/Carrossel';
import Tipografia from '../components/Tipografia';
import Botao from '../components/Botao';
import type { ExtendedCardProps } from '../components/Card';
import { getUserAlertas, getUserFavoritos, getUserSugeridos } from '../services/apiUser';
import { resolveAssetUrl } from '../services/apiConfig';
import { useAuth } from '../contexts/AuthContext';
import { useEdital } from '../contexts/EditalContext';
import { useToast } from '../contexts/ToastContext';
import type { Edital } from '../types/models';

const Usuario = () => {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { isFavorito, toggleFavorito } = useEdital();
  const { mostrarErro, mostrarSucesso } = useToast();

  const {
    data: favData,
    isLoading: loadingFav,
    isError: errFav,
    refetch: refetchFav,
  } = useQuery({
    queryKey: ['userFavoritos'],
    queryFn: getUserFavoritos,
  });

  const {
    data: sugData,
    isLoading: loadingSug,
    isError: errSug,
    refetch: refetchSug,
  } = useQuery({
    queryKey: ['userSugeridos'],
    queryFn: getUserSugeridos,
  });

  const { data: alertasData, isError: errAlertas, refetch: refetchAlertas } = useQuery({
    queryKey: ['userAlertas'],
    queryFn: getUserAlertas,
  });

  const favoritos = favData?.favoritos || [];
  const sugeridos = sugData?.sugeridos || [];
  const alertas = alertasData?.alertas || [];

  const nomeUsuario = usuario?.user?.name?.split(' ')[0] || 'visitante';
  const nomeOng = usuario?.ngo?.name;

  const handleToggleFavorito = async (editalId: string) => {
    try {
      const res = await toggleFavorito(editalId);
      mostrarSucesso(res.mensagem || 'Lista de favoritos atualizada.');
    } catch (erro) {
      mostrarErro(erro instanceof Error ? erro.message : 'Erro ao atualizar favorito.');
    }
  };

  const mapearCard = (edital: Edital): ExtendedCardProps => ({
    variante: 'simples',
    titulo: edital.nome,
    instituicao: edital.organizacao,
    descricao: edital.descricao,
    imagem: resolveAssetUrl(edital.imagem?.[0]),
    area: edital.categoria || 'Outros',
    validado: edital.validado,
    dataFim: edital.periodoInscricao?.fim,
    favoritoInicial: isFavorito(edital._id),
    onToggleFavorito: () => void handleToggleFavorito(edital._id),
    _id: edital._id || 'Erro',
  });

  return (
    <div className="flex flex-col min-h-screen bg-surface pt-16">
      <section className="bg-brand-900 text-white py-12 border-b border-brand-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-xs font-semibold text-blue-100 mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Meu painel
              </div>
              <Tipografia tipo="titulo" as="h1" className="!text-white mb-2">
                Olá, {nomeUsuario}
              </Tipografia>
              {nomeOng ? (
                <p className="inline-flex items-center gap-2 text-blue-100 text-sm sm:text-base font-medium">
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>{nomeOng}</span>
                </p>
              ) : (
                <p className="text-blue-100 text-sm sm:text-base">
                  Acompanhe suas oportunidades favoritas, sugestões enviadas e alertas de encerramento.
                </p>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Botao
                variante="outline"
                onClick={() => navigate('/editais')}
                className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20"
              >
                Explorar editais
              </Botao>
              <Botao
                variante="azul-claro"
                onClick={() => navigate('/sugerir')}
                className="!bg-white !text-brand-900 hover:!bg-blue-50"
              >
                <FilePlus2 className="w-4 h-4" />
                Sugerir edital
              </Botao>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <section aria-label="Resumo da conta" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-surface-card rounded-2xl border border-border-subtle p-6 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-muted">Editais favoritados</p>
              <p className="text-3xl font-extrabold text-ink mt-1 font-display">{favoritos.length}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-50 text-danger flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
          </div>

          <div className="lg:col-span-4 bg-surface-card rounded-2xl border border-border-subtle p-6 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-muted">Editais sugeridos</p>
              <p className="text-3xl font-extrabold text-ink mt-1 font-display">{sugeridos.length}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <FilePlus2 className="w-6 h-6" />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 bg-surface-card rounded-2xl border border-border-subtle p-6 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-muted">Encerram em até 7 dias</p>
              <p className="text-3xl font-extrabold text-ink mt-1 font-display">{alertas.length}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-warning flex items-center justify-center">
              <BellRing className="w-6 h-6" />
            </div>
          </div>
        </section>

        {errAlertas ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-danger text-sm font-medium">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>Não foi possível carregar os alertas de prazo.</span>
            </div>
            <Botao variante="outline" onClick={() => void refetchAlertas()} className="!py-1.5 !px-3 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              Tentar novamente
            </Botao>
          </div>
        ) : alertas.length > 0 ? (
          <section
            aria-label="Alertas de encerramento próximo"
            className="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-xs"
          >
            <div className="flex items-center gap-2.5 text-amber-900 mb-4">
              <CalendarClock className="w-5 h-5 shrink-0 text-warning" />
              <h2 className="text-base font-bold font-display">
                Editais acompanhados encerrando nos próximos 7 dias
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {alertas.map((a) => (
                <button
                  key={a._id}
                  type="button"
                  onClick={() => navigate(`/editais/${a._id}`)}
                  className="md:col-span-6 lg:col-span-4 bg-white border border-amber-200 hover:border-amber-400 rounded-xl p-4 text-left transition shadow-2xs flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-ink truncate">{a.nome}</p>
                    <p className="text-xs text-ink-muted truncate">{a.organizacao}</p>
                    <p className="text-xs font-semibold text-warning mt-1">
                      Encerra em {new Date(a.periodoInscricao.fim).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-warning shrink-0" />
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section aria-label="Editais favoritados por você" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Tipografia tipo="subtitulo" as="h2" className="text-2xl text-ink">
                Editais favoritados por você
              </Tipografia>
              <p className="text-sm text-ink-muted mt-1">
                Oportunidades salvas para acompanhamento rápido da sua equipe.
              </p>
            </div>
          </div>

          {errFav ? (
            <div className="bg-surface-card border border-border-subtle rounded-2xl p-8 text-center">
              <AlertCircle className="w-8 h-8 text-danger mx-auto mb-3" />
              <p className="text-base font-semibold text-ink mb-1">Erro ao carregar favoritos</p>
              <p className="text-sm text-ink-muted mb-5">Verifique sua conexão e tente novamente.</p>
              <Botao variante="azul-medio" onClick={() => void refetchFav()}>
                <RefreshCw className="w-4 h-4" />
                Tentar novamente
              </Botao>
            </div>
          ) : !loadingFav && favoritos.length === 0 ? (
            <div className="bg-surface-card border border-border-subtle rounded-2xl p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-ink-muted flex items-center justify-center mx-auto mb-3">
                <Heart className="w-6 h-6" />
              </div>
              <p className="text-base font-semibold text-ink mb-1">Nenhum edital favoritado</p>
              <p className="text-sm text-ink-muted mb-5">
                Explore os editais disponíveis e clique no coração para salvá-los aqui.
              </p>
              <Botao variante="azul-escuro" onClick={() => navigate('/editais')}>
                Explorar editais
              </Botao>
            </div>
          ) : (
            <Carrossel titulo="" cards={favoritos.map(mapearCard)} loading={loadingFav} />
          )}
        </section>

        <div className="h-px w-full bg-border-subtle" />

        <section aria-label="Editais sugeridos por você" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Tipografia tipo="subtitulo" as="h2" className="text-2xl text-ink">
                Editais sugeridos por você
              </Tipografia>
              <p className="text-sm text-ink-muted mt-1">
                Acompanhe o status de validação dos editais que você compartilhou com a comunidade.
              </p>
            </div>
          </div>

          {errSug ? (
            <div className="bg-surface-card border border-border-subtle rounded-2xl p-8 text-center">
              <AlertCircle className="w-8 h-8 text-danger mx-auto mb-3" />
              <p className="text-base font-semibold text-ink mb-1">Erro ao carregar sugeridos</p>
              <p className="text-sm text-ink-muted mb-5">Verifique sua conexão e tente novamente.</p>
              <Botao variante="azul-medio" onClick={() => void refetchSug()}>
                <RefreshCw className="w-4 h-4" />
                Tentar novamente
              </Botao>
            </div>
          ) : !loadingSug && sugeridos.length === 0 ? (
            <div className="bg-surface-card border border-border-subtle rounded-2xl p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-3">
                <FilePlus2 className="w-6 h-6" />
              </div>
              <p className="text-base font-semibold text-ink mb-1">Nenhuma sugestão por aqui... ainda.</p>
              <p className="text-sm text-ink-muted mb-5">
                Compartilhe editais e fortaleca a rede de oportunidades para outras organizações.
              </p>
              <Botao variante="azul-escuro" onClick={() => navigate('/sugerir')}>
                Sugerir edital
              </Botao>
            </div>
          ) : (
            <div className="space-y-6">
              <Carrossel titulo="" cards={sugeridos.map(mapearCard)} loading={loadingSug} />
              {!loadingSug && sugeridos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                  {sugeridos.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => navigate(`/editais/${item._id}`)}
                      className="lg:col-span-4 bg-surface-card border border-border-subtle hover:border-brand-700 rounded-xl p-4 flex items-center justify-between gap-3 text-left transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">{item.nome}</p>
                        <p className="text-xs text-ink-muted truncate">{item.categoria}</p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0 ${
                          item.validado
                            ? 'bg-emerald-50 text-success border border-emerald-200'
                            : 'bg-amber-50 text-warning border border-amber-200'
                        }`}
                      >
                        {item.validado ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Validado
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5" /> Em validação
                          </>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Usuario;
